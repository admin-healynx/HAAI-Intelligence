import { type NextRequest, NextResponse } from "next/server";
import { spawn, type ChildProcess } from "child_process";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const procs = new Map<string, ChildProcess>();

// Scan common Windows installation bases for a tool directory
function winScan(bases: string[], namePrefix: string[]): string | null {
  for (const base of bases) {
    try {
      const entries = fs.readdirSync(base, { withFileTypes: true });
      const matches = entries
        .filter(e => e.isDirectory() && namePrefix.some(p => e.name.toLowerCase().startsWith(p)))
        .map(e => e.name)
        .sort().reverse();
      if (matches.length > 0) return path.join(base, matches[0]);
    } catch {}
  }
  return null;
}

function detectJavaHome(): string | null {
  if (process.env.JAVA_HOME) return process.env.JAVA_HOME;
  if (process.platform !== "win32") return null;
  return winScan([
    "C:\\Program Files\\Java",
    "C:\\Program Files\\Eclipse Adoptium",
    "C:\\Program Files\\Microsoft",
    "C:\\Program Files\\OpenJDK",
    "C:\\Program Files\\Amazon Corretto",
    "C:\\Program Files (x86)\\Java",
  ], ["jdk", "jre"]);
}

function detectMavenHome(): string | null {
  if (process.platform !== "win32") return null;
  return winScan([
    "C:\\Program Files\\Apache\\maven",
    "C:\\Program Files\\Maven",
    "C:\\tools\\maven",
    "C:\\maven",
    "C:\\opt\\maven",
  ], ["apache-maven", "maven"]);
}

function buildEnv(command: string): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, FORCE_COLOR: "0", TERM: "dumb" };
  const SEP = path.delimiter;

  const javaHome = detectJavaHome();
  if (javaHome) {
    env.JAVA_HOME = javaHome;
    env.PATH = path.join(javaHome, "bin") + SEP + (env.PATH || "");
  }

  // Inject Maven bin if mvn command is used and not already on PATH
  if (/\bmvn\b/.test(command)) {
    const mvnHome = detectMavenHome();
    if (mvnHome) env.PATH = path.join(mvnHome, "bin") + SEP + (env.PATH || "");
  }

  return env;
}

export async function POST(req: NextRequest) {
  const { files, command } = await req.json();

  if (!command?.trim()) {
    return NextResponse.json({ error: "No command provided" }, { status: 400 });
  }

  const runId = randomUUID();
  const tmpDir = path.join(os.tmpdir(), `haai-run-${runId}`);

  // Write all files to temp dir preserving directory structure
  try {
    fs.mkdirSync(tmpDir, { recursive: true });
    for (const file of (files || [])) {
      if (!file.path || file.content == null) continue;
      const dest = path.join(tmpDir, file.path);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, file.content, "utf8");
    }
  } catch (e: any) {
    return NextResponse.json({ error: "Could not write files: " + e.message }, { status: 500 });
  }

  const encoder = new TextEncoder();
  const send = (controller: ReadableStreamDefaultController, type: string, text: string) => {
    try { controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type, text, runId })}\n\n`)); } catch {}
  };

  const stream = new ReadableStream({
    start(controller) {
      send(controller, "runId", runId);
      send(controller, "info", `⚙  ${tmpDir}`);

      const env = buildEnv(command);
      if (env.JAVA_HOME) send(controller, "info", `☕ JAVA_HOME = ${env.JAVA_HOME}`);

      send(controller, "cmd", `$ ${command}`);

      const isWin = process.platform === "win32";
      const shell = isWin ? "cmd.exe" : "sh";
      const flag  = isWin ? "/c"      : "-c";

      const proc = spawn(shell, [flag, command], {
        cwd: tmpDir,
        env,
        windowsHide: true,
      });

      procs.set(runId, proc);

      proc.stdout.on("data", (d) => send(controller, "stdout", d.toString()));
      proc.stderr.on("data", (d) => send(controller, "stderr", d.toString()));

      proc.on("error", (err) => {
        procs.delete(runId);
        send(controller, "error", `Failed to start: ${err.message}`);
        cleanup(tmpDir);
        controller.close();
      });

      proc.on("close", (code) => {
        procs.delete(runId);
        send(controller, "exit", `\nProcess exited with code ${code ?? "?"}`);
        cleanup(tmpDir);
        controller.close();
      });
    },
    cancel() {
      const proc = procs.get(runId);
      if (proc) { proc.kill(); procs.delete(runId); }
      cleanup(tmpDir);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
      "X-Run-Id": runId,
    },
  });
}

export async function DELETE(req: NextRequest) {
  try {
    const { runId } = await req.json();
    const proc = procs.get(runId);
    if (proc) {
      proc.kill(process.platform === "win32" ? undefined : "SIGTERM");
      procs.delete(runId);
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}

function cleanup(dir: string) {
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
}