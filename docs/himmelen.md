# Himmelen over deg

`geografi/himmelen.html` is embedded under Vær og klima on `/geografi#himmelen`. It replaced the modules «Jord · måne · sol» and «Årstider og solbane» on 30 December 2026. Their addresses (`geografi/jord-mane-sol.html`, `geografi/arstider-solbane.html`, `/geografi#system` and `/geografi#seasons`) open the matching part. The page covers what both modules tried to show: the path of the sun through the day and the year, the phases of the moon, and eclipses. Every view shows the same moment twice: from space to the left, and as a person on the ground sees it to the right. A small dome on the globe marks the same person, so students can connect the two.

## Parts

1. **Døgnet** – the earth turns a place into and out of sunlight while the sun crosses the sky there. The small dome can be dragged to any latitude.
2. **Året** – the orbit to the left. The daily sun paths are painted on the sky as the year runs. The patch of light on the ground shows how low sun is spread out. The axis can be set upright.
3. **Månen** – half the moon is always lit. The blue ring marks the half we can see, and the inset shows it enlarged.
4. **Formørkelser** – the total solar eclipse in Cádiz on 2 August 2027, the total lunar eclipse in Oslo on 20 December 2029, and all 13 new moons of 2027, which show why most of them give no eclipse.
5. **Oppdrag** – 11 questions (`oppdrag.js`) where students predict first and the model then plays the answer.

«Med egne øyne» moves the camera from outside the dome to the eyes of the person. `#dognet`, `#aret`, `#manen`, `#formorkelser` and `#oppdrag` open a part directly.

## Files in `assets/geography/himmelen/`

- `astro.js` sky geometry. `app.js` state, captions, controls and transitions. `scene.js` one canvas with two viewports, labels and dragging. `rom.js` the view from space. `bakke.js` the dome, sky, sun, moon and stars. `landskap.js` the landscapes. `stjerner.js` bright stars.
- `natt.webp` city lights, built by `scripts/himmelen/natt.py`.
- `assets/geography/romlab-embed.js` puts the page into `/geografi`.
- Bump the `?v=` numbers in the page and in the imports after a change.

## Model and simplifications

- Checked against Astronomy Engine: the position of the sun is within 0.3°, and day lengths agree within a few minutes. Times are solar time, except in Formørkelser.
- Sizes and distances are not to scale. «Ekte avstand» shows the moon 30 earth diameters away.
- In «Hvorfor ikke hver måned?» the moon's orbit is drawn with a tilt of 28° so that the shadow misses the enlarged earth. «Ekte avstand» uses the true 5.1°.
- Seen from outside, the dome is viewed at an angle. The distance between the discs of the sun, the moon and the earth's shadow is therefore set in the view plane, so the covered share matches the number shown.
- In «Månen» the date is the spring equinox and the orbit is flat, so phase and time are the only things that change.

## Tests

`node tests/himmelen.cjs [geometri|deler|bevegelse|oppdrag1|oppdrag2|visning|visning2]` starts its own server. The parts can run at the same time; software rendering makes them slow in a container. `tests/geography-space-labs.cjs` checks the page inside the geography menu.
