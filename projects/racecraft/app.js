import { validateScenario, compareStrategies } from './model.js';

const form = document.querySelector('#scenario-form');
const body = document.querySelector('#result-body');
const summary = document.querySelector('#result-summary');
const error = document.querySelector('#error');
const bars = document.querySelector('#breakdown-bars');
const explanation = document.querySelector('#winner-explanation');

const presets = {
  balanced: { laps: 30, base: 90, wear: 0.35, pit: 21 },
  highWear: { laps: 30, base: 90, wear: 0.8, pit: 21 },
  longPit: { laps: 30, base: 90, wear: 0.2, pit: 45 }
};

function makeText(tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  return element;
}

function render() {
  try {
    const scenario = validateScenario(Object.fromEntries(new FormData(form)));
    const results = compareStrategies(scenario);
    const fastest = results.reduce((best, current) => current.total < best.total ? current : best);
    body.replaceChildren();
    for (const result of results) {
      const row = document.createElement('tr');
      if (result === fastest) row.classList.add('best');
      const cells = [
        `${result.stops} ${result.stops === 1 ? 'stop' : 'stops'}${result === fastest ? ' · fastest' : ''}`,
        result.pits.length ? result.pits.join(', ') : '—',
        `${result.total.toFixed(1)} s`
      ];
      for (const value of cells) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }
      body.append(row);
    }
    summary.textContent = `In this model, the ${fastest.stops}-stop strategy has the lowest estimated time.`;
    const maxOverhead = Math.max(...results.map(result => result.breakdown.wear + result.breakdown.pit), 1);
    bars.replaceChildren();
    for (const result of results) {
      const row = makeText('div', 'bar-row', '');
      row.append(makeText('span', 'bar-label', `${result.stops} ${result.stops === 1 ? 'stop' : 'stops'}`));
      const track = makeText('div', 'bar-track', '');
      const wearSegment = makeText('span', 'bar-segment wear-segment', '');
      const pitSegment = makeText('span', 'bar-segment pit-segment', '');
      wearSegment.style.width = `${100 * result.breakdown.wear / maxOverhead}%`;
      pitSegment.style.width = `${100 * result.breakdown.pit / maxOverhead}%`;
      track.setAttribute('role', 'img');
      track.setAttribute('aria-label', `${result.stops} stops: ${result.breakdown.wear.toFixed(1)} seconds tire wear and ${result.breakdown.pit.toFixed(1)} seconds pit loss`);
      track.append(wearSegment, pitSegment);
      row.append(track, makeText('span', 'bar-value', `${(result.breakdown.wear + result.breakdown.pit).toFixed(1)} s`));
      bars.append(row);
    }
    const next = results.filter(result => result !== fastest).sort((a, b) => a.total - b.total)[0];
    const gap = next.total - fastest.total;
    explanation.textContent = `The ${fastest.stops}-stop plan adds ${fastest.breakdown.wear.toFixed(1)} s of tire wear and ${fastest.breakdown.pit.toFixed(1)} s of pit loss. It is ${gap.toFixed(1)} s ahead of the next option${gap < 0.05 ? ' (a tie at displayed precision)' : ''}. Equal totals favor fewer stops.`;
    error.hidden = true;
  } catch (cause) {
    error.textContent = cause.message;
    error.hidden = false;
    body.replaceChildren();
    bars.replaceChildren();
    summary.textContent = 'Enter valid scenario values to see the comparison.';
    explanation.textContent = '';
  }
}

form.addEventListener('submit', event => { event.preventDefault(); render(); });
form.addEventListener('input', render);
document.querySelectorAll('[data-preset]').forEach(button => button.addEventListener('click', () => {
  const values = presets[button.dataset.preset];
  for (const [key, value] of Object.entries(values)) form.elements[key].value = value;
  render();
}));
render();
