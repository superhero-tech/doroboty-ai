import { backup } from "./recovery";
import { mkdirSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Plugin } from "vite";
import { LOCAL_SCENARIO_PATH, MAX_IMPORT_BYTES, parseState, serializeForSave } from "./storage";

export function openScenarioDatabase(
  filename: string,
  mode: "server" | "inspect" | "restore" = "server",
) {
  if (mode !== "inspect") mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename, { readOnly: mode === "inspect" });
  if (mode !== "inspect")
    db.exec(`
    PRAGMA busy_timeout = 1000;
    CREATE TABLE IF NOT EXISTS scenario (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      revision INTEGER NOT NULL,
      snapshot TEXT NOT NULL
    ) STRICT;
  `);
  const read = db.prepare("SELECT revision, snapshot FROM scenario WHERE id = 1");
  const insert = db.prepare("INSERT OR IGNORE INTO scenario VALUES (1, 1, ?)");
  const update = db.prepare(
    "UPDATE scenario SET snapshot = ?, revision = revision + 1 WHERE id = 1 AND revision = ?",
  );
  function dailyCopy(snapshot: string) {
    try {
      backup(filename, snapshot, true);
    } catch {
      console.warn("[doRoboty.ai] backup.failed");
    }
  }
  const existing = read.get();
  if (mode === "server" && existing) dailyCopy(existing.snapshot as string);
  return {
    integrity: () => db.prepare("PRAGMA quick_check").get()?.quick_check === "ok",
    read: () => read.get() as { revision: number; snapshot: string } | undefined,
    save(snapshot: string, revision: number) {
      const result = revision === 0 ? insert.run(snapshot) : update.run(snapshot, revision);
      if (mode === "server" && revision === 0 && result.changes === 1) dailyCopy(snapshot);
      return result.changes === 1;
    },
    close: () => db.close(),
  };
}

function isLocalRequest(req: IncomingMessage) {
  const host = req.headers.host ?? "";
  const origin = req.headers.origin;
  return (
    ["127.0.0.1", "::1"].includes(req.socket.remoteAddress ?? "") &&
    /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/.test(host) &&
    (!origin || origin === `http://${host}`)
  );
}

async function serveScenario(
  db: ReturnType<typeof openScenarioDatabase>,
  req: IncomingMessage,
  res: ServerResponse,
) {
  const end = (status: number, body?: string) => {
    res.statusCode = status;
    res.end(body);
  };
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (!isLocalRequest(req)) return end(403);
  if (req.method === "GET") {
    const saved = db.read();
    res.setHeader("ETag", `"${saved?.revision ?? 0}"`);
    return end(200, saved?.snapshot ?? "null");
  }
  if (req.method !== "PUT") {
    res.setHeader("Allow", "GET, PUT");
    return end(405);
  }
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") return end(415);
  const match = req.headers["if-match"]?.match(/^"(0|[1-9]\d*)"$/);
  const revision = match ? Number(match[1]) : NaN;
  if (!Number.isSafeInteger(revision) || revision === Number.MAX_SAFE_INTEGER) return end(428);

  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false }) as AsyncIterable<Buffer>) {
    bytes += chunk.length;
    if (bytes > MAX_IMPORT_BYTES) {
      res.setHeader("Connection", "close");
      req.resume();
      return end(413);
    }
    chunks.push(chunk);
  }
  let snapshot: string;
  try {
    snapshot = serializeForSave(parseState(Buffer.concat(chunks).toString("utf8")));
  } catch {
    return end(400);
  }
  if (!db.save(snapshot, revision)) return end(409);
  res.setHeader("ETag", `"${revision + 1}"`);
  end(204);
}

export function localSqlite(): Plugin {
  return {
    name: "doroboty-local-sqlite",
    configureServer(server) {
      const host = server.config.server.host;
      if (host !== "127.0.0.1" && host !== "localhost" && host !== "::1")
        throw new Error(
          "Local SQLite requires a loopback host. Use --mode browser for LAN previews.",
        );
      const db = openScenarioDatabase(resolve(server.config.root, ".doroboty/scenario.sqlite"));
      server.httpServer?.once("close", () => db.close());
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== LOCAL_SCENARIO_PATH) return next();
        void serveScenario(db, req, res).catch(() => {
          if (!res.headersSent) res.statusCode = 500;
          res.end();
        });
      });
    },
  };
}
