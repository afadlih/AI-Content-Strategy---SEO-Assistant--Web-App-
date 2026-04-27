import "server-only";

type LogLevel = "info" | "warn" | "error";

type LogPayload = {
  event: string;
  level?: LogLevel;
  requestId?: string;
  route?: string;
  status?: number;
  latencyMs?: number;
  metadata?: Record<string, unknown>;
  error?: string;
};

function writeConsole(level: LogLevel, line: string) {
  if (level === "error") {
    console.error(line);
    return;
  }

  if (level === "warn") {
    console.warn(line);
    return;
  }

  console.log(line);
}

async function appendDevLog(line: string) {
  if (process.env.NODE_ENV !== "development") {
    return;
  }

  try {
    const [{ appendFile, mkdir }, { join }] = await Promise.all([
      import("fs/promises"),
      import("path")
    ]);

    const dir = join(process.cwd(), ".logs");
    const filePath = join(dir, "app.log");
    await mkdir(dir, { recursive: true });
    await appendFile(filePath, `${line}\n`, "utf8");
  } catch {
    // best effort only
  }
}

export function createRequestId(): string {
  return crypto.randomUUID();
}

export function logEvent(payload: LogPayload) {
  const level = payload.level ?? "info";
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    event: payload.event,
    requestId: payload.requestId,
    route: payload.route,
    status: payload.status,
    latencyMs: payload.latencyMs,
    metadata: payload.metadata,
    error: payload.error
  });

  writeConsole(level, line);
  void appendDevLog(line);
}

