import { mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { expect, it, vi } from "vitest";
import { initialState, transition } from "./model";
import { openScenarioDatabase } from "./sqlite-server";
import { serializeForSave, parseState } from "./storage";
import { backup, copies, readCopy } from "./recovery";

it("recovers jobs, applications and calibration after losing SQLite and rejects corrupt backups", () => {
  const cwd = mkdtempSync(join(tmpdir(), "recovery-"));
  const file = join(cwd, ".doroboty/scenario.sqlite");
  const cli = (...args: string[]) =>
    execFileSync(
      resolve("node_modules/.bin/jiti"),
      [resolve("src/features/prototype/recovery-cli.ts"), ...args],
      { cwd, encoding: "utf8", stdio: "pipe" },
    );
  try {
    const state = initialState();
    const job = state.jobs[0];
    const questions = (["must_have", "should_have", "nice_to_have"] as const).map(
      (priority, i) => ({
        id: "q-" + i,
        text: "Question " + i,
        priority,
        options: [
          { id: "yes", text: "Yes", points: 10 },
          { id: "no", text: "No", points: 0 },
        ],
      }),
    );
    job.calibration = { questions, openQuestion: "Why?" };
    const data = transition(transition(state, { type: "select_person", id: "candidate-anna" }), {
      type: "submit",
      jobId: job.id,
      notes: "",
      generated: "",
      answer: "My application answer with sufficient detail.",
      consent: true,
      calibration: {
        answers: questions.map((q) => ({ questionId: q.id, optionId: "yes" })),
        openAnswer: "Example",
      },
    });
    expect(data.calibrations).toHaveLength(1);
    const original = serializeForSave(data);
    const db = openScenarioDatabase(file);
    db.save(original, 0);
    db.close();
    openScenarioDatabase(file).close();
    expect(copies(file)).toHaveLength(1);
    const name = cli("backup").trim();
    expect(cli("restore")).toContain(name);
    renameSync(file, file + ".lost");
    cli("restore", name);
    const restored = openScenarioDatabase(file);
    expect(parseState(restored.read()!.snapshot)).toEqual(data);
    restored.save(serializeForSave(state), 1);
    restored.close();
    cli("restore", name);
    expect(copies(file).some((n) => readCopy(file, n) === serializeForSave(state))).toBe(true);
    writeFileSync(join(cwd, ".doroboty/backups", name), "{}");
    expect(() => cli("restore", name)).toThrow();
    expect(() => readCopy(file, "../scenario.sqlite")).toThrow();
    const final = openScenarioDatabase(file);
    expect(final.read()?.snapshot).toBe(original);
    final.close();
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}, 20000);

it("rotates seven valid snapshots and takes one per local startup day", () => {
  const cwd = mkdtempSync(join(tmpdir(), "rotation-"));
  const file = join(cwd, "scenario.sqlite");
  vi.useFakeTimers();
  try {
    const snapshot = serializeForSave(initialState());
    for (let i = 1; i <= 9; i++) {
      vi.setSystemTime(new Date(2026, 1, i, 12));
      expect(backup(file, snapshot, true)).toBeTruthy();
      expect(backup(file, snapshot, true)).toBeUndefined();
    }
    expect(copies(file)).toHaveLength(7);
    expect(new Date(Number(copies(file).at(-1)!.slice(0, 13))).getDate()).toBe(3);
    expect(() => backup(file, "{}")).toThrow();
    expect(copies(file)).toHaveLength(7);
  } finally {
    vi.useRealTimers();
    rmSync(cwd, { recursive: true, force: true });
  }
});
