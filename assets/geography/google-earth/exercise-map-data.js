const decoder = new TextDecoder();

async function unpack(bytes, format) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format));
  return new Response(stream).arrayBuffer();
}

async function localAsset(name) {
  const response = await fetch(new URL(name, self.location.href));
  if (!response.ok) throw new Error('Kartdata kunne ikke lastes');
  return response.arrayBuffer();
}

// A KMZ is a ZIP archive. Read its central directory, then only unpack the
// entry we need. The KMZ files also remain available for Google Earth.
async function kmzEntry(name, pathname) {
  const archive = await localAsset(name);
  const zip = new DataView(archive);
  const zip16 = offset => zip.getUint16(offset, true);
  const zip32 = offset => zip.getUint32(offset, true);
  const start = Math.max(0, archive.byteLength - 65557);
  let footer = archive.byteLength - 22;
  while (footer >= start && zip32(footer) !== 0x06054b50) footer--;
  if (footer < start) throw new Error('Ugyldig KMZ-fil');

  let offset = zip32(footer + 16);
  for (let entry = 0; entry < zip16(footer + 10); entry++) {
    if (zip32(offset) !== 0x02014b50) throw new Error('Ugyldig KMZ-oppføring');
    const nameLength = zip16(offset + 28);
    const filename = decoder.decode(new Uint8Array(archive, offset + 46, nameLength));
    if (filename === pathname) {
      const header = zip32(offset + 42);
      if (zip32(header) !== 0x04034b50) throw new Error('Ugyldig KMZ-hode');
      const start = header + 30 + zip16(header + 26) + zip16(header + 28);
      const bytes = new Uint8Array(archive, start, zip32(offset + 20));
      const method = zip16(offset + 10);
      if (method === 0) return bytes;
      if (method === 8) return unpack(bytes, 'deflate-raw');
      throw new Error('Ukjent KMZ-komprimering');
    }
    offset += 46 + nameLength + zip16(offset + 30) + zip16(offset + 32);
  }
  throw new Error('Kartlaget mangler i KMZ-fila');
}

async function baseMap() {
  const bytes = await localAsset('../sources/mapwiz-world/land-50m-289cdd844986.geojson.gz');
  const gzipped = new Uint8Array(bytes, 0, 2).join(',') === '31,139';
  return JSON.parse(decoder.decode(gzipped ? await unpack(bytes, 'gzip') : bytes)).features;
}

async function listPlacemarks(filename, pathname, addFeature) {
  const xml = decoder.decode(await kmzEntry(filename, pathname));
  // The earthquake export includes a long description for every event.
  // Ignore them and send coordinates/depths only to the viewer.
  for (const [, feature] of xml.matchAll(/<Placemark\b[^>]*>([\s\S]*?)<\/Placemark>/g)) addFeature(feature);
}

function coords(text) {
  return text.trim().split(/\s+/).map(pair => pair.split(',', 2).map(Number))
    .filter(([lon, lat]) => Number.isFinite(lon) && Number.isFinite(lat));
}

async function boundaries() {
  const lines = { convergent: [], divergent: [], transform: [], other: [] };
  await listPlacemarks('plategrenser.kmz', 'doc.kml', feature => {
    const label = feature.match(/<td>LABEL<\/td>\s*<td>(\w+)/)?.[1].toLowerCase();
    for (const [, coordinates] of feature.matchAll(/<LineString>[\s\S]*?<coordinates>([^<]+)<\/coordinates>[\s\S]*?<\/LineString>/g)) {
      const line = coords(coordinates);
      if (line.length > 1) (Object.hasOwn(lines, label) ? lines[label] : lines.other).push(line);
    }
  });
  return lines;
}

function point(feature) {
  const raw = feature.match(/<Point\b[^>]*>[\s\S]*?<coordinates>([^<]+)<\/coordinates>/)?.[1];
  return raw && coords(raw)[0];
}

async function quakes() {
  const positions = [];
  await listPlacemarks('jordskjelv-m5-1994-2023.kmz', 'doc.kml', feature => {
    const location = point(feature);
    const depth = feature.match(/<dt>Depth<\/dt><dd>([-\d.]+)\s*km/)?.[1];
    if (location && depth !== undefined) positions.push(...location, Math.max(0, Number(depth)));
  });
  return Float32Array.from(positions);
}

async function volcanoes() {
  const positions = [];
  await listPlacemarks('vulkaner-holocen.kmz', 'gvp_world.kml', feature => {
    const location = point(feature);
    const name = feature.match(/<name>([^<]+)<\/name>/)?.[1]?.trim();
    if (location) positions.push([...location, name || 'Vulkan']);
  });
  return positions;
}

async function age() {
  const bytes = await kmzEntry('age-of-lithosphere.kmz', 'files/globalisochron.png');
  return createImageBitmap(new Blob([bytes], { type: 'image/png' }), {
    resizeWidth: 3600, resizeHeight: 1800, resizeQuality: 'high'
  });
}

async function terrain() {
  const bytes = await localAsset('../physical-globe/earth-relief.webp');
  return createImageBitmap(new Blob([bytes], { type: 'image/webp' }));
}

const loaders = { base: baseMap, boundaries, quakes, volcanoes, age, terrain };
self.addEventListener('message', async event => {
  const layer = event.data;
  if (!Object.hasOwn(loaders, layer)) return;
  try {
    const data = await loaders[layer]();
    const transfer = layer === 'age' || layer === 'terrain' ? [data] : layer === 'quakes' ? [data.buffer] : [];
    self.postMessage({ layer, data }, transfer);
  } catch (error) {
    console.error(error);
    self.postMessage({ layer, failed: true });
  }
});
