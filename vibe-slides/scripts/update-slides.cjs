/**
 * 从「文案大纲」重新生成 slides.json，不依赖 Vite。
 * 用法：在 vibe-slides 目录执行 node scripts/update-slides.cjs
 * 或：npm run slides:sync
 */
const fs = require("fs");
const path = require("path");
const figlet = require("figlet");

const rootDir = path.resolve(__dirname, "..");
const outlineCandidates = [
  path.join(rootDir, "slides-outline.md"),
  path.resolve(rootDir, "../slides-outline.vibe-coding.md"),
];
const mdPath =
  outlineCandidates.find((candidate) => fs.existsSync(candidate)) ||
  outlineCandidates[1];
const outPath = path.join(rootDir, "src/data/slides.json");

function parse() {
  try {
    if (!fs.existsSync(mdPath)) {
      console.warn("[update-slides] Markdown 未找到:", mdPath);
      return 0;
    }
    const content = fs.readFileSync(mdPath, "utf-8");
    const lines = content.split("\n");
    const slides = [];
    let currentSlide = null;
    let nextIndex = 1;

    const pushSlide = () => {
      if (currentSlide) {
        if (!currentSlide.cmd && !currentSlide._hideCmd) {
          const idx = currentSlide._index ?? 0;
          const num = String(idx).padStart(2, "0");
          currentSlide.cmd = `cat slide_${num}.md`;
        }
        delete currentSlide._index;
        delete currentSlide._asciiFont;
        delete currentSlide._hideCmd;
        delete currentSlide.points;
        delete currentSlide.prompts;
        if (currentSlide.items && currentSlide.items.length === 0) {
          delete currentSlide.items;
        }
        slides.push(currentSlide);
        currentSlide = null;
      }
    };

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === "---") {
        pushSlide();
        currentSlide = {
          items: [],
          _index: nextIndex++,
          _asciiFont: "Slant",
        };
        continue;
      }

      if (!currentSlide && trimmed.startsWith("## ")) {
        pushSlide();
        currentSlide = {
          items: [],
          _index: nextIndex++,
          _asciiFont: "Slant",
        };
      }

      if (!currentSlide) continue;

      if (trimmed.startsWith("[PROMPT:")) {
        const promptText = trimmed.match(/\[PROMPT:\s*(.*?)\]/)?.[1]?.trim() || "";
        if (promptText) {
          currentSlide.items.push({ type: "prompt", text: promptText });
        }
      } else if (trimmed === "[NO_CMD]") {
        currentSlide._hideCmd = true;
        delete currentSlide.cmd;
      } else if (trimmed.startsWith("[CMD:")) {
        currentSlide.cmd = trimmed.match(/\[CMD:\s*(.*?)\]/)?.[1]?.trim() || "";
        currentSlide._hideCmd = false;
      } else if (trimmed.startsWith("[ASCII_FONT:")) {
        const fontName = trimmed.match(/\[ASCII_FONT:\s*(.*?)\]/)?.[1]?.trim() || "";
        if (fontName) currentSlide._asciiFont = fontName;
      } else if (trimmed.startsWith("[ASCII:")) {
        const text = trimmed.match(/\[ASCII:\s*(.*?)\]/)?.[1]?.trim() || "";
        if (text) {
          const font = currentSlide._asciiFont || "Slant";
          let asciiBlock;
          try {
            asciiBlock = figlet.textSync(text, { font });
          } catch {
            asciiBlock = figlet.textSync(text, { font: "Slant" });
          }
          if (asciiBlock) {
            if (currentSlide.ascii) {
              currentSlide.ascii = `${currentSlide.ascii}\n${asciiBlock}`;
            } else {
              currentSlide.ascii = asciiBlock;
            }
          }
        }
      } else if (trimmed.startsWith("## ")) {
        currentSlide.title = trimmed.substring(3).trim();
      } else if (trimmed.startsWith("> ")) {
        currentSlide.subtitle = trimmed.substring(2).trim();
      } else if (trimmed.startsWith("- ")) {
        const afterBullet = trimmed.substring(2).trim();
        const promptMatch = afterBullet.match(/^\[PROMPT:\s*(.*?)\]$/);
        if (promptMatch) {
          const promptText = promptMatch[1].trim();
          if (promptText) {
            currentSlide.items.push({ type: "prompt", text: promptText });
          }
        } else {
          currentSlide.items.push({
            type: "point",
            text: afterBullet.replace(/\*\*/g, "").trim(),
          });
        }
      }
    }
    pushSlide();

    fs.writeFileSync(outPath, JSON.stringify(slides, null, 2));
    console.log("[update-slides] 已从大纲更新", outPath, "—", slides.length, "页");
    return slides.length;
  } catch (e) {
    console.error("[update-slides] 解析失败:", e);
    return 0;
  }
}

parse();
