import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { initialState } from "./model";
import { openScenarioDatabase } from "./sqlite-server";
import { serializeState } from "./storage";

it("keeps the first migrated snapshot and accepts changes only from the current revision", () => {
  const directory = mkdtempSync(join(tmpdir(), "doroboty-sqlite-"));
  const filename = join(directory, "scenario.sqlite");
  const original = serializeState(initialState());
  const updated = serializeState({ ...initialState(), activePersonId: "candidate-anna" });
  const first = openScenarioDatabase(filename);
  const second = openScenarioDatabase(filename);
  try {
    expect(first.read()).toBeUndefined();
    expect(first.save(original, 0)).toBe(true);
    expect(second.save(updated, 0)).toBe(false);
    expect(second.read()).toEqual({ revision: 1, snapshot: original });
    expect(second.save(updated, 1)).toBe(true);
    expect(first.save(original, 1)).toBe(false);
    const restarted = openScenarioDatabase(filename);
    expect(restarted.read()).toEqual({ revision: 2, snapshot: updated });
    restarted.close();
  } finally {
    first.close();
    second.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
