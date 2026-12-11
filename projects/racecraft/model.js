export function validateScenario(raw) {
  for (const [key, value] of Object.entries(raw)) {
    if (String(value).trim() === '') throw new Error(`${key} is required.`);
  }
  const values = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, Number(value)]));
  const bounds = { laps: [6, 80], base: [40, 180], wear: [0, 3], pit: [0, 120] };
  for (const [key, [min, max]] of Object.entries(bounds)) {
    if (!Number.isFinite(values[key]) || values[key] < min || values[key] > max) {
      throw new Error(`${key} must be between ${min} and ${max}.`);
    }
  }
  if (!Number.isInteger(values.laps)) throw new Error('Race length must be a whole number of laps.');
  return values;
}

export function stintTime(length, base, wear) {
  return length * base + wear * length * (length - 1) / 2;
}

export function strategyTime(scenario, pits) {
  const breakdown = strategyBreakdown(scenario, pits);
  return breakdown.total;
}

export function strategyBreakdown(scenario, pits) {
  const boundaries = [0, ...pits, scenario.laps];
  const base = scenario.laps * scenario.base;
  const pit = pits.length * scenario.pit;
  let wear = 0;
  for (let i = 1; i < boundaries.length; i++) {
    const length = boundaries[i] - boundaries[i - 1];
    if (length < 1) throw new Error('Every stint needs at least one lap.');
    wear += stintTime(length, 0, scenario.wear);
  }
  return { base, wear, pit, total: base + wear + pit };
}

export function compareStrategies(scenario) {
  const results = [];
  for (let stops = 0; stops <= 2; stops++) {
    let best = { stops, pits: [], total: Infinity };
    if (stops === 0) best.total = strategyTime(scenario, []);
    if (stops === 1) {
      for (let a = 1; a < scenario.laps; a++) {
        const total = strategyTime(scenario, [a]);
        if (total < best.total) best = { stops, pits: [a], total };
      }
    }
    if (stops === 2) {
      for (let a = 1; a < scenario.laps - 1; a++) {
        for (let b = a + 1; b < scenario.laps; b++) {
          const total = strategyTime(scenario, [a, b]);
          if (total < best.total) best = { stops, pits: [a, b], total };
        }
      }
    }
    results.push({ ...best, breakdown: strategyBreakdown(scenario, best.pits) });
  }
  return results;
}
