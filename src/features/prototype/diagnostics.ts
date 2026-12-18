type DiagnosticCode =
  "render.failed" | "render.recovered" | "storage.read_failed" | "storage.write_failed";

export function reportDiagnostic(code: DiagnosticCode) {
  console.warn(`[doRoboty.ai] ${code}`);
}
