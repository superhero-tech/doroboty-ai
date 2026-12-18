import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { backup, copies, readCopy } from "./recovery";
import { openScenarioDatabase } from "./sqlite-server";
import { LOCAL_SCENARIO_PATH, parseState } from "./storage";

async function run() {
  const file = resolve(".doroboty/scenario.sqlite");
  const [command, name] = process.argv.slice(2);
  if (command === "restore" && !name) {
    const names = copies(file);
    if (!names.length) throw new Error("Brak kopii.");
    for (const copy of names)
      console.log(new Date(Number(copy.slice(0, 13))).toLocaleString("pl-PL"), copy);
    console.log("npm run restore -- NAZWA_KOPII");
    return;
  }
  const selected = command === "restore" ? readCopy(file, name) : undefined;
  if (!selected && !existsSync(file)) throw new Error("Brak bazy SQLite.");
  const db = openScenarioDatabase(file, selected ? "restore" : "inspect");
  try {
    if (!db.integrity()) throw new Error("Błąd integralności SQLite.");
    const row = db.read();
    if (selected) {
      if (row) backup(file, row.snapshot);
      if (!db.save(selected, row?.revision ?? 0))
        throw new Error("Konflikt zapisu. Zatrzymaj serwer i spróbuj ponownie.");
      console.log("Przywrócono scenariusz. Odśwież wszystkie karty.");
    } else if (command === "backup") {
      if (!row) throw new Error("Brak zapisanego scenariusza.");
      console.log(backup(file, row.snapshot));
    } else if (command === "healthcheck") {
      if (row) parseState(row.snapshot);
      const port = process.env.DOROBOTY_PORT ?? "3001";
      if (!/^\d{1,5}$/.test(port)) throw new Error("Niepoprawny port.");
      const base = `http://127.0.0.1:${port}`;
      const get = (path: string) =>
        fetch(base + path, { signal: AbortSignal.timeout(5000), redirect: "error" });
      const home = await get("/");
      const api = await get(LOCAL_SCENARIO_PATH);
      if (
        !home.ok ||
        !(await home.text()).includes('id="root"') ||
        !api.ok ||
        api.headers.get("etag") !== '"' + (row?.revision ?? 0) + '"' ||
        (await api.text()) !== (row?.snapshot ?? "null")
      )
        throw new Error("Sprawdź serwer i połączenie z SQLite.");
      console.log("OK: strona, API i SQLite.", row ? "Scenariusz poprawny." : "Baza jest pusta.");
    } else throw new Error("Nieznane polecenie.");
  } finally {
    db.close();
  }
}
run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
