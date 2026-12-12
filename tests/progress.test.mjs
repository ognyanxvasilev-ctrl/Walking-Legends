import test from "node:test";
import assert from "node:assert/strict";

import {
  PROGRESS_BACKUP_FORMAT,
  PROGRESS_BACKUP_VERSION,
  STORAGE_KEY,
  createProgressBackup,
  loadProgress,
  normaliseProgress,
  parseProgressBackup,
  resetProgress,
  saveProgress,
  serialiseProgressBackup,
} from "../js/progress.js";

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test("stored progress is normalised without losing valid player choices", () => {
  const state = normaliseProgress({
    xp: 250.9,
    found: [1, 1, 2, -1, "3"],
    character: { name: "  Ada  ", role: "Scholar", hair: "Wavy", skin: "Deep", outfit: "Royal Blue" },
  });

  assert.deepEqual(state, {
    xp: 250,
    found: [1, 2],
    character: { name: "Ada", role: "Scholar", hair: "Wavy", skin: "Deep", outfit: "Royal Blue" },
  });
});

test("broken local storage falls back to a safe new explorer", () => {
  const storage = memoryStorage({ [STORAGE_KEY]: "not json" });
  assert.deepEqual(loadProgress(storage), resetProgress());
});

test("progress can be saved and reset without retaining discoveries or XP", () => {
  const storage = memoryStorage();
  assert.equal(saveProgress(storage, { xp: 100, found: [1], character: { name: "Alex" } }), true);
  assert.equal(loadProgress(storage).xp, 100);
  assert.deepEqual(resetProgress().found, []);
  assert.equal(resetProgress().xp, 0);
});


test("progress backups are versioned and restore a normalised explorer", () => {
  const serialised = serialiseProgressBackup({
    xp: 301.9,
    found: [1, 1, 3],
    character: { name: "  Iona  ", role: "Guardian" },
  });
  const restored = parseProgressBackup(serialised);

  assert.equal(restored.ok, true);
  assert.deepEqual(restored.progress, {
    xp: 301,
    found: [1, 3],
    character: {
      name: "Iona",
      role: "Guardian",
      hair: "Short",
      skin: "Medium",
      outfit: "Forest Green",
    },
  });

  const backup = createProgressBackup(restored.progress);
  assert.equal(backup.format, PROGRESS_BACKUP_FORMAT);
  assert.equal(backup.version, PROGRESS_BACKUP_VERSION);
});

test("progress backup import rejects unrelated, malformed, and unsupported files", () => {
  assert.deepEqual(parseProgressBackup("not json"), { ok: false, reason: "invalid-json" });
  assert.deepEqual(parseProgressBackup(JSON.stringify({ format: "other", version: 1, progress: {} })), {
    ok: false,
    reason: "wrong-format",
  });
  assert.deepEqual(
    parseProgressBackup(JSON.stringify({ format: PROGRESS_BACKUP_FORMAT, version: 99, progress: {} })),
    { ok: false, reason: "unsupported-version" },
  );
  assert.deepEqual(
    parseProgressBackup(JSON.stringify({ format: PROGRESS_BACKUP_FORMAT, version: PROGRESS_BACKUP_VERSION })),
    { ok: false, reason: "invalid-backup" },
  );
});
