import { calculate } from './core.mjs';

const sections = [
  ['fout', 'force', [
    ['force', ['m','v','r'], [[0,'m/s²'],[1,'N'],[2,'N']]],
  ]],
  ['pout', 'period', [
    ['period', ['m2','r2','T'], [[0,'m/s'],[2,'N'],[3,'rad/s']]],
    ['omega', ['m2','r2','om'], [[0,'m/s'],[2,'N']]],
    ['rpm', ['rpm'], [[0,'rad/s']]],
  ]],
  ['bout', 'bank', [
    ['bankAngle', ['vb','rb'], [[0,'°']]],
    ['bankSpeed', ['th','rb','mu'], [[0,'m/s']]],
    ['bankSpeed', ['th','rb',0], [[0,'m/s']]],
  ]],
  ['cout', 'pendulum', [
    ['pendulum', ['mc','L','ang'], [[0,'s'],[1,'m'],[2,'m/s'],[3,'N']]],
    ['loop', ['rl'], [[0,'m/s']]],
  ]],
];

const formatter = new Intl.NumberFormat('en', { maximumSignificantDigits: 5 });
const scientific = new Intl.NumberFormat('en', { notation: 'scientific', maximumSignificantDigits: 5 });
const element = id => document.getElementById(id);

function parseInput(id) {
  const text = element(id).value.trim()
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, digit => String(digit.charCodeAt(0) & 15))
    .replaceAll('\u066b', '.').replaceAll('\u2212', '-');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return NaN;
  return Number(text);
}

function showResults(output, locale, tasks) {
  output.replaceChildren();
  const list = document.createElement('dl');
  let index = 0;
  for (const [mode, inputs, columns] of tasks) {
    let values, error;
    try {
      values = calculate(mode, inputs.map(input => typeof input === 'number' ? input : parseInput(input)));
    } catch (cause) {
      error = copy.errors[cause.message];
      if (!error) throw cause;
    }
    for (const [position, unit] of columns) {
      const term = document.createElement('dt');
      const value = document.createElement('dd');
      term.textContent = locale.labels[index++];
      if (error) {
        value.className = 'error';
        value.textContent = error;
      } else {
        const amount = values[position];
        const format = Math.abs(amount) >= 1e6 || (amount !== 0 && Math.abs(amount) < 0.001) ? scientific : formatter;
        value.textContent = `${format.format(amount)} ${unit}`;
        value.dir = 'ltr';
      }
      list.append(term, value);
    }
  }
  const hint = document.createElement('p');
  hint.className = 'hint';
  hint.textContent = locale.hint;
  output.append(list, hint);
}

const response = await fetch(new URL('./copy.ar.json', import.meta.url));
if (!response.ok) throw new Error('Could not load interface copy');
const copy = await response.json();
for (const [id, key, tasks] of sections) {
  const output = element(id);
  const update = () => showResults(output, copy[key], tasks);
  output.closest('form').addEventListener('submit', event => {
    event.preventDefault();
    update();
  });
  update();
}
