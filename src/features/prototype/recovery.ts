import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { parseState, serializeForSave } from "./storage";

const directory = (file: string) => join(dirname(file), "backups");
export function copies(file: string) {
  const folder = directory(file);
  return existsSync(folder)
    ? readdirSync(folder)
        .filter((name) => /^\d{13}-[a-f0-9-]{36}\.json$/.test(name))
        .sort()
        .reverse()
    : [];
}

export function readCopy(file: string, name: string) {
  if (!copies(file).includes(name)) throw new Error("Wybierz nazwę z listy kopii.");
  return serializeForSave(parseState(readFileSync(join(directory(file), name), "utf8")));
}

// The scenario is the only durable payload. Restore through the normal revision check.
export function backup(file: string, snapshot: string, daily = false) {
  const folder = directory(file);
  const now = new Date();
  if (
    daily &&
    copies(file).some(
      (name) => new Date(Number(name.slice(0, 13))).toDateString() === now.toDateString(),
    )
  )
    return;
  const data = serializeForSave(parseState(snapshot));
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const name = now.getTime() + "-" + randomUUID() + ".json";
  const target = join(folder, name);
  writeFileSync(target + ".tmp", data, { flag: "wx", mode: 0o600, flush: true });
  renameSync(target + ".tmp", target);
  for (const old of copies(file).slice(7)) unlinkSync(join(folder, old));
  return name;
}
