const examples = [
  {
    title: 'Euler–Cromer',
    description: 'Oppdater farten før posisjonen. Her er nedover positiv retning, med luftmotstand proporsjonal med v².',
    code: `m, g, k = 0.20, 9.81, 0.015
dt = 0.01
y, v = 0.0, 0.0
for steg in range(200):
    F = m*g - k*v*abs(v)
    a = F/m
    v += a*dt
    y += v*dt
print(y, v)  # etter 2 s`
  },
  {
    title: 'Arbeid fra en variabel kraft',
    description: 'Trapesmetoden summerer arealet under kraftkurven. Her trekker vi ut en fjær.',
    code: `def kraft(x):
    return 40*x  # N

dx = 0.001
W = 0.0
for i in range(200):
    x = i*dx
    W += (kraft(x) + kraft(x+dx))/2*dx
print(W)  # fra 0 til 0,20 m`
  },
  {
    title: 'Fart fra posisjonsmålinger',
    description: 'En sentral differanse beregner farten ved de indre målepunktene.',
    code: `t = [0.0, 0.1, 0.2, 0.3, 0.4]
s = [0.0, 0.02, 0.08, 0.18, 0.32]
for i in range(1, len(t)-1):
    ds = s[i+1] - s[i-1]
    dt = t[i+1] - t[i-1]
    print(t[i], ds/dt)`
  },
  {
    title: 'Gjentatte målinger',
    description: 'Bruk gjennomsnitt og halv variasjonsbredde for en enkel oppsummering.',
    code: `x = [1.26, 1.28, 1.25, 1.27]
middel = sum(x)/len(x)
delta = (max(x) - min(x))/2
print(f"{middel:.3f} ± {delta:.3f}")`
  }
];

export function programmering() {
  const grid = document.createElement('div');
  grid.className = 'programmering';
  for (const {title, description, code} of examples) {
    const example = document.createElement('article');
    const heading = document.createElement('h3');
    const explanation = document.createElement('p');
    const pre = document.createElement('pre');
    const snippet = document.createElement('code');
    heading.textContent = title;
    explanation.textContent = description;
    snippet.textContent = code;
    pre.append(snippet);
    example.append(heading, explanation, pre);
    grid.append(example);
  }
  return grid;
}
