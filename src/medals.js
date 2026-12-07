import { challenges, difficulties } from './data.js';

export const MEDAL_STORAGE_KEY = 'maths-mythology.v2.medals';

function emptyCounts() {
  return Object.fromEntries(challenges.map(({ id }) => [
    id,
    Object.fromEntries(difficulties.map((difficulty) => [difficulty.id, 0])),
  ]));
}

function emptyInventory() {
  return { earned: emptyCounts(), balance: emptyCounts() };
}

function readInventory(storage) {
  let raw;
  try {
    raw = storage?.getItem(MEDAL_STORAGE_KEY);
  } catch {
    return undefined;
  }

  try {
    const saved = JSON.parse(raw ?? 'null');
    const inventory = emptyInventory();

    for (const { id } of challenges) {
      for (const difficulty of difficulties) {
        const earned = saved?.earned?.[id]?.[difficulty.id];
        const balance = saved?.balance?.[id]?.[difficulty.id];

        if (!Number.isSafeInteger(earned) || !Number.isSafeInteger(balance)
          || earned < 0 || balance < 0 || balance > earned) return emptyInventory();

        inventory.earned[id][difficulty.id] = earned;
        inventory.balance[id][difficulty.id] = balance;
      }
    }

    return inventory;
  } catch {
    return emptyInventory();
  }
}

export function browserStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function createMedalInventory(storage) {
  let inventory = readInventory(storage) ?? emptyInventory();

  function refresh() {
    if (storage) inventory = readInventory(storage) ?? inventory;
  }

  return {
    getInventory() {
      refresh();
      return structuredClone(inventory);
    },
    award(character, difficulty) {
      // Read the latest persisted counts before awarding, including wins in other tabs.
      // After a write failure, keep using the in-memory counts for this session.
      refresh();

      inventory.earned[character][difficulty]++;
      inventory.balance[character][difficulty]++;

      try {
        storage?.setItem(MEDAL_STORAGE_KEY, JSON.stringify(inventory));
      } catch {
        storage = undefined;
      }
    },
  };
}

export function medalTotals(earned) {
  return Object.fromEntries(difficulties.map(({ id }) => [
    id,
    challenges.reduce((total, challenge) => total + earned[challenge.id][id], 0),
  ]));
}
