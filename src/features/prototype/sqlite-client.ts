import type { State } from "./model";
import {
  LOCAL_SCENARIO_PATH,
  parseState,
  serializeForSave,
  type readState,
  type ScenarioSession,
} from "./storage";

const unavailable =
  "Lokalna baza SQLite jest niedostępna. Zmiany pozostaną w tej karcie. Wyeksportuj je w ustawieniach przed odświeżeniem.";

async function request(options?: RequestInit) {
  try {
    return await fetch(LOCAL_SCENARIO_PATH, { ...options, signal: AbortSignal.timeout(6000) });
  } catch {
    throw new Error(unavailable);
  }
}

function getRevision(response: Response) {
  const revision = response.headers.get("ETag");
  if (!revision?.match(/^"\d+"$/)) throw new Error(unavailable);
  return revision;
}

export async function openSqliteSession(
  browser: ReturnType<typeof readState>,
): Promise<ScenarioSession> {
  const response = await request();
  if (!response.ok) throw new Error(unavailable);
  let revision = getRevision(response);
  const empty = revision === '"0"';
  const persist = async (state: State) => {
    const saved = await request({
      method: "PUT",
      headers: { "Content-Type": "application/json", "If-Match": revision },
      body: serializeForSave(state),
    });
    if (saved.status === 409) return false;
    if (saved.status !== 204) throw new Error(unavailable);
    revision = getRevision(saved);
    return true;
  };
  if (empty && !browser.blocked && browser.raw != null) {
    // The matching empty revision makes the migration safe across tabs.
    if (!(await persist(browser.state))) return openSqliteSession({ ...browser, raw: null });
  }
  return {
    mode: "sqlite",
    state: empty ? browser.state : parseState(await response.text()),
    original: browser.original,
    blocked: empty && browser.blocked,
    issue: empty && browser.blocked ? browser.issue : "",
    persist,
  };
}

export function unavailableSqliteSession(browser: ReturnType<typeof readState>): ScenarioSession {
  return {
    ...browser,
    mode: "sqlite",
    issue: unavailable,
    persist: async () => {
      throw new Error(unavailable);
    },
  };
}
