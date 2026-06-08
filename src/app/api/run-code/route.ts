import { NextRequest, NextResponse } from "next/server";
import { execSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 15;

const LANG_CONFIG: Record<string, { ext: string; cmd: (f: string) => string; check: () => boolean }> = {
  python: { ext: "py", cmd: f => `python3 "${f}"`, check: () => { try { execSync("python3 --version"); return true; } catch { return false; } } },
  javascript: { ext: "js", cmd: f => `node "${f}"`, check: () => { try { execSync("node --version"); return true; } catch { return false; } } },
  typescript: { ext: "ts", cmd: f => `npx ts-node --skip-project "${f}"`, check: () => true },
  java: { ext: "java", cmd: f => `cd "${path.dirname(f)}" && javac "${path.basename(f)}" && java -cp "${path.dirname(f)}" Main`, check: () => { try { execSync("java --version"); return true; } catch { return false; } } },
  cpp: { ext: "cpp", cmd: f => { const out = f.replace(".cpp",""); return `g++ -o "${out}" "${f}" && "${out}"`; }, check: () => { try { execSync("g++ --version"); return true; } catch { return false; } } },
};

export async function POST(req: NextRequest) {
  try {
    const { code, language, stdin = "" } = await req.json();
    if (!code) return NextResponse.json({ error: "No code provided" }, { status: 400 });

    const lang = LANG_CONFIG[language] || LANG_CONFIG.python;
    const tmpDir = os.tmpdir();
    const fileName = `haai_run_${Date.now()}.${lang.ext}`;
    const filePath = path.join(tmpDir, fileName);

    fs.writeFileSync(filePath, code);

    try {
      const output = execSync(lang.cmd(filePath), {
        timeout: 10000,
        maxBuffer: 1024 * 1024,
        input: stdin,
        env: { ...process.env, PYTHONUNBUFFERED: "1" },
      }).toString();

      fs.unlinkSync(filePath);
      return NextResponse.json({ success: true, output: output.trim(), error: null });
    } catch (execErr: any) {
      try { fs.unlinkSync(filePath); } catch {}
      const errOutput = (execErr.stderr?.toString() || execErr.stdout?.toString() || execErr.message || "Runtime error").trim();
      return NextResponse.json({ success: false, output: null, error: errOutput });
    }
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
