/**
 * 生成包含全部 figlet 字体的 ASCII 预览页。
 * 运行: node scripts/generate-ascii-preview.js
 */
import figlet from "figlet";
import { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SAMPLE_TEXT = "VIBE CODING";

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function main() {
  const fonts = await new Promise((resolve, reject) => {
    figlet.fonts((err, list) => (err ? reject(err) : resolve(list)));
  });

  const cards = [];
  let successCount = 0;
  for (const fontName of fonts) {
    let ascii = "";
    try {
      ascii = figlet.textSync(SAMPLE_TEXT, { font: fontName });
    } catch (_) {
      ascii = `[该字体无法渲染 "${SAMPLE_TEXT}"]`;
    }
    if (ascii && ascii.trim()) successCount++;
    const label =
      fontName === "Slant" ? `${fontName}（当前 deck 使用）` : fontName;
    cards.push(
      `    <div class="card">
      <h2>${escapeHtml(label)}</h2>
      <pre>${escapeHtml(ascii)}</pre>
    </div>`
    );
  }

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ASCII 字体预览 — VIBE CODING（${fonts.length} 种）</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet" />
  <style>
    :root { --bg: #09090B; --green: #22C55E; --green-dim: rgba(34, 197, 94, 0.7); --text: #A1A1AA; --border: #333333; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 2rem; background: var(--bg); color: var(--text); font-family: 'JetBrains Mono', monospace; font-size: 14px; }
    h1 { color: var(--green); font-size: 1.25rem; margin-bottom: 0.5rem; }
    .sub { color: var(--text); margin-bottom: 2rem; font-size: 0.9rem; }
    .grid { display: flex; flex-direction: column; gap: 1.5rem; max-width: none; }
    .card { background: rgba(30, 30, 30, 0.6); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem; overflow-x: auto; }
    .card h2 { color: var(--green-dim); font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 0.75rem 0; padding-bottom: 0.4rem; border-bottom: 1px solid var(--border); }
    .card pre { margin: 0; font-family: 'JetBrains Mono', monospace; font-weight: 700; color: var(--green); text-shadow: 0 0 20px rgba(34, 197, 94, 0.35); white-space: pre; line-height: 1.2; font-size: clamp(10px, 1.6vw, 14px); transform-origin: left top; max-height: none; overflow-x: auto; overflow-y: visible; }
    .note { margin-top: 2rem; padding: 1rem; background: rgba(34, 197, 94, 0.08); border: 1px solid rgba(34, 197, 94, 0.25); border-radius: 8px; color: var(--text); font-size: 0.85rem; }
  </style>
</head>
<body>
  <h1># ASCII 字体预览 — 示例文字 "${escapeHtml(SAMPLE_TEXT)}"</h1>
  <p class="sub">共 ${fonts.length} 种字体（${successCount} 种可正常渲染），选一个后在 <code>vite.config.ts</code> 里把 <code>font: 'Slant'</code> 改成对应字体名。</p>
  <div class="grid">
${cards.join("\n")}
  </div>
  <div class="note">
    <strong>如何切换：</strong> 打开 <code>vibe-slides/vite.config.ts</code>，找到 <code>figlet.textSync(text, { font: 'Slant' })</code>，把 <code>'Slant'</code> 改成上面任意字体名。
  </div>
</body>
</html>
`;

  const outPath = join(__dirname, "..", "public", "ascii-font-preview.html");
  writeFileSync(outPath, html, "utf8");
  console.log(`已生成 ${outPath}，共 ${fonts.length} 种字体，${successCount} 种可预览。`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
