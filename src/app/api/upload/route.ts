import { type NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

function toStr(v: any): string { return v ? String(v).trim() : ""; }
function toArr(v: any): string[] {
  if (!v) return [];
  if (Array.isArray(v)) return v.map(x => toStr(x)).filter(Boolean);
  if (typeof v === "string") return v.split("\n").map(s => s.trim()).filter(Boolean);
  return [];
}

// Build complete standalone HTML document
function buildStandaloneHtml(bodyHtml: string, name: string, role: string, email: string, phone: string, location: string): string {
  const contact = [email, phone, location].filter(Boolean).join(" &nbsp;·&nbsp; ");
  const header = name ? `
  <div style="margin-bottom:16pt;padding-bottom:10pt;border-bottom:2pt solid #2B579A;">
    <div style="font-size:20pt;font-weight:700;color:#2B579A;margin:0 0 3pt;line-height:1.2;">${name}</div>
    ${role ? `<div style="font-size:11pt;color:#444;margin:0 0 2pt;">${role}</div>` : ""}
    ${contact ? `<div style="font-size:10pt;color:#777;margin:0;">${contact}</div>` : ""}
  </div>` : "";

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: white; }
  body {
    font-family: Calibri, "Segoe UI", Arial, sans-serif;
    font-size: 11pt;
    color: #000;
    line-height: 1.15;
    padding: 1in 0.75in;
    outline: none;
    word-wrap: break-word;
  }
  p { margin: 0 0 5pt; font-size: 11pt; line-height: 1.15; }
  p:empty { margin: 0 0 3pt; }
  h1 { font-size: 16pt; font-weight: 700; margin: 0 0 6pt; color: #000; }
  h2 { font-size: 13pt; font-weight: 700; color: #244061; border-bottom: 1.5pt solid #244061; margin: 14pt 0 4pt; padding-bottom: 3pt; }
  h3 { font-size: 11.5pt; font-weight: 700; color: #244061; margin: 10pt 0 2pt; }
  h4 { font-size: 11pt; font-weight: 700; color: #404040; margin: 8pt 0 2pt; }
  ul { margin: 0 0 4pt 0; padding-left: 0; list-style: none; }
  ul li { font-size: 11pt; line-height: 1.45; margin: 0 0 4pt; padding-left: 22pt; position: relative; text-align: justify; }
  ul li::before { content: "❖"; position: absolute; left: 4pt; color: #000; font-size: 10pt; top: 1pt; }
  ol { margin: 0 0 6pt 0; padding-left: 18pt; }
  ol li { font-size: 11pt; line-height: 1.45; margin: 0 0 3pt; }
  table { width: 100%; border-collapse: collapse; margin: 0 0 8pt; border: none; }
  td, th { padding: 0; border: none; vertical-align: top; font-size: 11pt; }
  a { color: #0563C1; text-decoration: underline; }
  strong, b { font-weight: 700; }
  em, i { font-style: italic; }
  u { text-decoration: underline; }
  ::selection { background: #B3D7FF; }
</style>
</head>
<body contenteditable="true" spellcheck="true">
${bodyHtml}
</body>
</html>`;
}

async function extractFile(file: File, buffer: Buffer): Promise<{ text: string; bodyHtml: string }> {
  const name = file.name.toLowerCase();

  // DOCX — use python-docx for exact formatting
  if (name.endsWith(".docx") || file.type.includes("wordprocessingml")) {
    try {
      const { docxToHtml } = await import("@/lib/docx-to-html");
      const bodyHtml = await docxToHtml(buffer);
      // Also get raw text via mammoth
      const mammoth = require("mammoth");
      const raw = await mammoth.extractRawText({ buffer }).catch(() => ({ value: "" }));
      return { text: raw.value, bodyHtml };
    } catch (e: any) {
      console.error("[UPLOAD] python-docx failed, falling back to mammoth:", e.message);
      // Fallback to mammoth
      const mammoth = require("mammoth");
      const [raw, html] = await Promise.all([
        mammoth.extractRawText({ buffer }),
        mammoth.convertToHtml({ buffer }),
      ]);
      return { text: raw.value, bodyHtml: html.value };
    }
  }

  // PDF
  if (name.endsWith(".pdf")) {
    const pdfParse = require("pdf-parse");
    const r = await pdfParse(buffer);
    const bodyHtml = r.text.split("\n").map((l: string) => {
      const t = l.trim();
      if (!t) return "<p>&nbsp;</p>";
      if (t.length < 50 && t === t.toUpperCase() && t.length > 3) return `<h2>${t}</h2>`;
      if (/^[v•\-\*►▪▸◆→●]\s/.test(t)) return `<li>${t.replace(/^[v•\-\*►▪▸◆→●]\s+/, "")}</li>`;
      return `<p style="text-align:justify;">${t}</p>`;
    }).join("");
    return { text: r.text, bodyHtml };
  }

  // DOC (old format)
  if (name.endsWith(".doc")) {
    try {
      const mammoth = require("mammoth");
      const [raw, html] = await Promise.all([
        mammoth.extractRawText({ buffer }),
        mammoth.convertToHtml({ buffer }),
      ]);
      return { text: raw.value, bodyHtml: html.value };
    } catch {
      const text = buffer.toString("utf-8");
      return { text, bodyHtml: text.split("\n").map(l => l.trim() ? `<p>${l}</p>` : "<p>&nbsp;</p>").join("") };
    }
  }

  // Plain text
  const text = buffer.toString("utf-8").replace(/\r\n/g, "\n");
  const bodyHtml = text.split("\n").map(l => l.trim() ? `<p style="text-align:justify;">${l}</p>` : "<p>&nbsp;</p>").join("");
  return { text, bodyHtml };
}

export async function POST(req: NextRequest) {
  try {
    const { parseCvWithAI } = await import("@/lib/ai");
    const { prisma } = await import("@/lib/db");
    const { createSession } = await import("@/lib/auth");

    const formData = await req.formData();
    const file = formData.get("cv") as File | null;
    const phone = toStr(formData.get("phone")).replace(/\D/g, "").slice(-10);

    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    if (phone.length !== 10) return NextResponse.json({ error: "Valid 10-digit mobile number required" }, { status: 400 });
    if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Max file size is 10MB" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());

    let rawText = "", bodyHtml = "";
    try {
      const r = await extractFile(file, buffer);
      rawText = r.text;
      bodyHtml = r.bodyHtml;
      console.log(`[UPLOAD] Extracted: text=${rawText.length} bodyHtml=${bodyHtml.length}`);
    } catch (e: any) {
      return NextResponse.json({ error: `Could not read file: ${e.message}` }, { status: 400 });
    }

    if (rawText.trim().length < 30) {
      return NextResponse.json({ error: "Could not extract text. Try saving as PDF." }, { status: 400 });
    }

    // Extract all text from Word header/footer XML sections (mammoth misses these)
    // This is where name, phone, email often live in DOCX CVs
    let headerName = "";
    let headerText = "";
    const isDocxFile = file.name.toLowerCase().match(/\.docx?$/);
    if (isDocxFile) {
      try {
        const JSZip = require("jszip");
        const zip = await JSZip.loadAsync(buffer);
        const headerFooterFiles = ["word/header1.xml", "word/header2.xml", "word/header3.xml", "word/footer1.xml", "word/footer2.xml"];
        for (const hf of headerFooterFiles) {
          const entry = zip.file(hf);
          if (!entry) continue;
          const xml = await entry.async("text");
          const texts = [...xml.matchAll(/<w:t[^>]*>([^<]+)<\/w:t>/g)].map(m => m[1].trim()).filter(Boolean);
          headerText += texts.join(" ") + "\n";
          // Pick name from first header (short, no @ or long digit runs)
          if (!headerName && hf === "word/header1.xml") {
            for (const t of texts) {
              if (t.length > 2 && t.length < 40 && !t.includes("@") && !/\d{5}/.test(t) && !/Email|Contact|Phone|Mobile/i.test(t)) {
                headerName = t.trim();
                break;
              }
            }
          }
        }
        if (headerText.trim()) {
          rawText = headerText + "\n" + rawText;
          console.log(`[UPLOAD] Header/footer text prepended (${headerText.length} chars): "${headerText.slice(0, 120)}"`);
        }
      } catch(e) {
        console.log("[UPLOAD] Header extraction skipped:", (e as any).message);
      }
    }

    // AI parse
    let parsed: any = {};
    try {
      parsed = await parseCvWithAI(rawText);
      // Use header name if AI couldn't find it
      if (!parsed.name || parsed.name === "Not provided" || parsed.name === "null") {
        if (headerName) parsed.name = headerName;
      }
      console.log(`[UPLOAD] Parsed: name=${parsed.name} exp=${parsed.experiences?.length} proj=${parsed.projects?.length}`);
    } catch (e: any) {
      return NextResponse.json({ error: "AI parsing failed: " + e.message }, { status: 500 });
    }

    // Validate that the submitted phone appears in the raw CV text
    // Strip all non-digits from the CV and check if the 10-digit phone (or its +91 variant) is present
    const cvDigits = rawText.replace(/\D/g, "");
    const phoneFoundInCv = cvDigits.includes(phone) || cvDigits.includes("91" + phone);
    // Extract all 10-digit sequences from CV for debug
    const cvPhoneMatches = rawText.match(/[\d\s\-\+\.]{10,16}/g)?.map(m => m.replace(/\D/g, "").slice(-10)).filter(d => d.length === 10) ?? [];
    console.log(`[UPLOAD] Phone check:`);
    console.log(`  submitted   = "${phone}"`);
    console.log(`  AI parsed   = "${toStr(parsed.phone)}"`);
    console.log(`  CV all-digits (first 80) = "${cvDigits.slice(0, 80)}"`);
    console.log(`  CV 10-digit candidates = ${JSON.stringify([...new Set(cvPhoneMatches)])}`);
    console.log(`  found = ${phoneFoundInCv}`);
    if (!phoneFoundInCv) {
      return NextResponse.json({ error: "Mobile number should match the one in your CV" }, { status: 400 });
    }

    // Build final standalone HTML (header already embedded by python converter)
    const cvHtml = buildStandaloneHtml(bodyHtml, "", "", "", "", "");

    // Upsert user
    const user = await prisma.user.upsert({
      where: { phone },
      create: { phone, name: toStr(parsed.name)||null, email: toStr(parsed.email)||null },
      update: { ...(parsed.name?{name:toStr(parsed.name)}:{}), ...(parsed.email?{email:toStr(parsed.email)}:{}) },
    });

    // Store raw file as base64 for docx-preview (only for docx/doc)
    const isDocx = file.name.toLowerCase().match(/\.docx?$/);
    const cvRaw = isDocx ? buffer.toString('base64') : null;

    // Upsert profile
    const prof = await prisma.profile.upsert({
      where: { userId: user.id },
      create: { userId:user.id, role:toStr(parsed.role)||null, location:toStr(parsed.location)||null, linkedin:toStr(parsed.linkedin)||null, summary:toStr(parsed.summary)||null, rawCvText:rawText, cvHtml, cvRaw, cvFileName:file.name },
      update: { role:toStr(parsed.role)||null, location:toStr(parsed.location)||null, linkedin:toStr(parsed.linkedin)||null, summary:toStr(parsed.summary)||null, rawCvText:rawText, cvHtml, cvRaw, cvFileName:file.name },
    });

    // Save sections
    await prisma.experience.deleteMany({ where:{profileId:prof.id} });
    for (let i=0; i<(parsed.experiences||[]).length; i++) {
      const e=parsed.experiences[i];
      try { await prisma.experience.create({data:{profileId:prof.id,role:toStr(e.role)||"Role",company:toStr(e.company)||"Company",location:toStr(e.location)||null,period:toStr(e.period)||"",bullets:toArr(e.bullets),sortOrder:i}}); } catch {}
    }
    await prisma.education.deleteMany({ where:{profileId:prof.id} });
    for (let i=0; i<(parsed.education||[]).length; i++) {
      const e=parsed.education[i];
      try { await prisma.education.create({data:{profileId:prof.id,degree:toStr(e.degree)||"Degree",institute:toStr(e.institute)||"Institute",period:toStr(e.period)||"",score:toStr(e.score)||null,sortOrder:i}}); } catch {}
    }
    await prisma.skill.deleteMany({ where:{profileId:prof.id} });
    for (const [cat,names] of Object.entries(parsed.skills||{})) {
      for (const n of toArr(names as any)) {
        try { await prisma.skill.create({data:{profileId:prof.id,category:toStr(cat),name:n}}); } catch {}
      }
    }
    await prisma.project.deleteMany({ where:{profileId:prof.id} });
    for (let i=0; i<(parsed.projects||[]).length; i++) {
      const p=parsed.projects[i];
      try { await prisma.project.create({data:{profileId:prof.id,name:toStr(p.name)||"Project",desc:toStr(p.desc)||null,impact:toStr(p.impact)||null,sortOrder:i}}); } catch {}
    }
    await prisma.certification.deleteMany({ where:{profileId:prof.id} });
    for (let i=0; i<(parsed.certifications||[]).length; i++) {
      const c=parsed.certifications[i];
      const n=typeof c==="string"?c:toStr((c as any)?.name);
      if(n) try { await prisma.certification.create({data:{profileId:prof.id,name:n,sortOrder:i}}); } catch {}
    }

    const fullProfile = await prisma.profile.findUniqueOrThrow({
      where:{id:prof.id},
      include:{user:{select:{id:true,name:true,email:true,phone:true}},experiences:{orderBy:{sortOrder:"asc"}},education:{orderBy:{sortOrder:"asc"}},skills:{orderBy:[{category:"asc"},{name:"asc"}]},projects:{orderBy:{sortOrder:"asc"}},certifications:{orderBy:{sortOrder:"asc"}}},
    });
    (fullProfile as any).cvHtml = cvHtml;
    (fullProfile as any).cvRaw = cvRaw;

    const token = await createSession(user.id, user.phone);
    console.log(`[UPLOAD] Done. exp:${fullProfile.experiences.length} skills:${fullProfile.skills.length}`);

    const response = NextResponse.json({ success:true, token, profile:{...fullProfile,userId:user.id,userPhone:user.phone,userName:user.name,userEmail:user.email} });
    response.cookies.set("haai_token", token, {httpOnly:true,sameSite:"lax",maxAge:60*60*24*30,path:"/"});
    return response;

  } catch (err: any) {
    console.error("[UPLOAD] Fatal:", err?.message);
    return NextResponse.json({ error: err?.message||"Upload failed" }, { status: 500 });
  }
}
