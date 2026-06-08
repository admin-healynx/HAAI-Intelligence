import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

const PYTHON_SCRIPT = `
import sys, re, zipfile, html as hl
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH

def get_header(docx_path):
    try:
        with zipfile.ZipFile(docx_path, 'r') as z:
            if 'word/header1.xml' not in z.namelist():
                return '', '', ''
            content = z.read('word/header1.xml').decode('utf-8')
        texts = re.findall(r'<w:t[^>]*>([^<]{1,200})</w:t>', content)
        name, email, contact = '', '', ''
        for i, t in enumerate(texts):
            ts = t.strip()
            if not ts or ts.startswith('<'): continue
            # Detect name: short, mostly letters, no @
            if len(ts) < 30 and '@' not in ts and 'Email' not in ts and 'Contact' not in ts and re.match(r'^[A-Z][A-Za-z .]+$', ts):
                if len(ts) > 3: name = ts
            if 'Email:' in ts:
                for j in range(i+1, min(i+5, len(texts))):
                    nt = texts[j].strip()
                    if '@' in nt or (email and nt and not nt.startswith('<')): 
                        email += nt
            if 'Contact No' in ts or ('Contact' in ts and 'No' in ts):
                for j in range(i+1, min(i+3, len(texts))):
                    nt = texts[j].strip()
                    if re.search(r'[6-9]\\d{9}', nt):
                        contact = re.search(r'[6-9]\\d{9}', nt).group()
                        break
        # Fallback
        if not name:
            m = re.search(r'>([A-Z]{2,}\\s+[A-Z]{2,})<', content)
            if m: name = m.group(1)
        if not email:
            m = re.search(r'[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}', content, re.I)
            if m: email = m.group()
        if not contact:
            m = re.search(r'[6-9]\\d{9}', content)
            if m: contact = m.group()
        return name.strip(), email.strip(), contact.strip()
    except Exception as e:
        return '', '', ''

def brun(run, text=None):
    t = hl.escape(text if text is not None else run.text)
    if not t: return ''
    s = []
    if run.bold: s.append('font-weight:700')
    if run.italic: s.append('font-style:italic')
    if run.underline: s.append('text-decoration:underline')
    try:
        c = run.font.color.rgb
        if c: s.append(f'color:#{str(c)}')
    except: pass
    try:
        sz = run.font.size
        if sz and abs(sz.pt - 11) > 0.5: s.append(f'font-size:{sz.pt:.0f}pt')
    except: pass
    try:
        fn = run.font.name
        if fn and fn not in ('Calibri','Arial',''):
            s.append(f"font-family:'{fn}',Georgia,serif")
    except: pass
    return f'<span style="{";".join(s)}">{t}</span>' if s else t

def align(p):
    a = p.alignment
    if a == WD_ALIGN_PARAGRAPH.JUSTIFY: return 'text-align:justify'
    if a == WD_ALIGN_PARAGRAPH.CENTER: return 'text-align:center'
    if a == WD_ALIGN_PARAGRAPH.RIGHT: return 'text-align:right'
    return ''

def is_bullet(p):
    t = p.text.strip()
    if p.style.name == 'List Paragraph': return True
    if len(t) > 1 and t[0] == 'v' and t[1] == ' ': return True
    # Wingdings bullet in first run
    for r in p.runs[:2]:
        try:
            if r.font.name and 'Wingding' in r.font.name: return True
        except: pass
    return False

def bullet_inner(p):
    parts, skip = [], True
    for r in p.runs:
        txt = r.text
        if skip:
            try:
                if r.font.name and 'Wingding' in r.font.name:
                    continue  # skip wingdings bullet char
            except: pass
            if txt.startswith('v '):
                txt = txt[2:]; skip = False
            elif txt.strip() == 'v':
                skip = False; continue
            else:
                skip = False
        parts.append(brun(r, txt))
    return ''.join(parts) or hl.escape(p.text.lstrip('v').strip())

def convert(docx_path):
    name, email, contact = get_header(docx_path)
    doc = Document(docx_path)
    paras = doc.paragraphs
    out = []

    # Header
    if name or email or contact:
        out.append(f'''<table style="width:100%;border-collapse:collapse;margin-bottom:8pt"><tr>
<td style="padding:0;border:none;font-family:'Bookman Old Style',Georgia,serif;font-size:12pt;font-weight:700;color:#666699;vertical-align:top">{hl.escape(name)}</td>
<td style="padding:0;border:none;text-align:right;font-family:Calibri,Arial,sans-serif;font-size:10pt;color:#6666FF;font-weight:700;vertical-align:top">{"&#9993;&nbsp;Email: " + hl.escape(email) + "<br>" if email else ""}{"Contact No: " + hl.escape(contact) if contact else ""}</td>
</tr></table>
<hr style="border:none;border-top:1.5pt solid #666699;margin:0 0 10pt">''')

    i = 0
    while i < len(paras):
        p = paras[i]
        txt = p.text.strip()
        sty = p.style.name
        ac = align(p)
        acs = f';{ac}' if ac else ''

        if not txt:
            out.append('<p style="margin:0 0 3pt">&nbsp;</p>')
            i += 1; continue

        inner = ''.join(brun(r) for r in p.runs) or hl.escape(txt)

        if sty.startswith('Heading 1'):
            out.append(f'<h1 style="{ac}">{inner}</h1>')
        elif sty.startswith('Heading 2'):
            out.append(f'<h2>{inner}</h2>')
        elif sty.startswith('Heading 3'):
            out.append(f'<h3>{inner}</h3>')
        elif is_bullet(p):
            items = [f'<li style="margin:0 0 4pt{acs}">{bullet_inner(p)}</li>']
            i += 1
            while i < len(paras):
                np = paras[i]
                if not is_bullet(np): break
                na = align(np)
                nas = f';{na}' if na else ''
                items.append(f'<li style="margin:0 0 4pt{nas}">{bullet_inner(np)}</li>')
                i += 1
            out.append('<ul>' + ''.join(items) + '</ul>')
            continue
        else:
            out.append(f'<p style="margin:0 0 5pt{acs}">{inner}</p>')
        i += 1

    return '\\n'.join(out)

print(convert(sys.argv[1]))
`;

const CSS = `
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: white; }
body {
  font-family: Cambria, Georgia, 'Times New Roman', serif;
  font-size: 11pt;
  color: #000;
  line-height: 1.15;
  padding: 1in 0.75in;
  outline: none;
  word-wrap: break-word;
}
p { margin: 0 0 5pt; line-height: 1.15; font-size: 11pt; }
p:empty { margin: 0 0 3pt; }
h1 { font-size: 18pt; font-weight: 700; color: #000; margin: 0 0 6pt; font-family: Cambria, Georgia, serif; }
h2 { font-size: 13pt; font-weight: 700; color: #244061; border-bottom: 1.5pt solid #244061; margin: 14pt 0 4pt; padding-bottom: 3pt; font-family: Cambria, Georgia, serif; }
h3 { font-size: 11.5pt; font-weight: 700; color: #244061; margin: 10pt 0 2pt; font-family: Cambria, Georgia, serif; }
h4 { font-size: 11pt; font-weight: 700; color: #404040; margin: 8pt 0 2pt; }
ul { margin: 0 0 4pt; padding: 0; list-style: none; }
ul li { padding-left: 22pt; position: relative; line-height: 1.45; margin: 0 0 4pt; font-size: 11pt; }
ul li::before { content: "\\2756"; position: absolute; left: 2pt; top: 1pt; font-size: 10pt; }
ol { margin: 0 0 6pt; padding-left: 20pt; }
ol li { line-height: 1.45; margin: 0 0 3pt; font-size: 11pt; }
table { width: 100%; border-collapse: collapse; }
td, th { border: none; padding: 0; vertical-align: top; }
a { color: #0563C1; text-decoration: underline; }
strong, b { font-weight: 700; }
em, i { font-style: italic; }
u { text-decoration: underline; }
hr { border: none; border-top: 1.5pt solid #666699; margin: 4pt 0 8pt; }
::selection { background: #B3D7FF; }
`;

export async function docxToHtml(buffer: Buffer): Promise<string> {
  const tmpDir = os.tmpdir();
  const ts = Date.now();
  const inputPath = path.join(tmpDir, `cv_${ts}.docx`);
  const scriptPath = path.join(tmpDir, `cv_${ts}.py`);

  try {
    fs.writeFileSync(inputPath, buffer);
    fs.writeFileSync(scriptPath, PYTHON_SCRIPT);
    const bodyHtml = execSync(`python3 "${scriptPath}" "${inputPath}"`, {
      timeout: 30000,
      maxBuffer: 10 * 1024 * 1024,
    }).toString();

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>${CSS}</style>
</head>
<body contenteditable="true" spellcheck="true">
${bodyHtml}
</body>
</html>`;
  } finally {
    try { fs.unlinkSync(inputPath); } catch {}
    try { fs.unlinkSync(scriptPath); } catch {}
  }
}
