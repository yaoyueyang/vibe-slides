import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "fs";
import path from "path";
import figlet from "figlet";

function slideParserPlugin() {
  // 兼容当前与历史命名，避免改名后热更新链路失效。
  const outlineCandidates = [
    path.resolve(__dirname, "slides-outline.md"),
    path.resolve(__dirname, "../slides-outline.vibe-coding.md"),
  ];
  const mdPath =
    outlineCandidates.find((candidate) => fs.existsSync(candidate)) ??
    outlineCandidates[1];
  const outPath = path.resolve(__dirname, "src/data/slides.json");

  const parse = () => {
    try {
      if (!fs.existsSync(mdPath)) {
        console.warn("[slide-parser] Markdown 未找到:", mdPath);
        return;
      }
      const content = fs.readFileSync(mdPath, "utf-8");
      const lines = content.split("\n");
      const slides: any[] = [];
      let currentSlide: any = null;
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

      for (let line of lines) {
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
          const promptText =
            trimmed.match(/\[PROMPT:\s*(.*?)\]/)?.[1]?.trim() || "";
          if (promptText) {
            currentSlide.items.push({ type: "prompt", text: promptText });
          }
        } else if (trimmed === "[NO_CMD]") {
          currentSlide._hideCmd = true;
          delete currentSlide.cmd;
        } else if (trimmed.startsWith("[CMD:")) {
          currentSlide.cmd =
            trimmed.match(/\[CMD:\s*(.*?)\]/)?.[1]?.trim() || "";
          currentSlide._hideCmd = false;
        } else if (trimmed.startsWith("[ASCII_FONT:")) {
          const fontName =
            trimmed.match(/\[ASCII_FONT:\s*(.*?)\]/)?.[1]?.trim() || "";
          if (fontName) currentSlide._asciiFont = fontName;
        } else if (trimmed.startsWith("[ASCII:")) {
          const text = trimmed.match(/\[ASCII:\s*(.*?)\]/)?.[1]?.trim() || "";
          if (text) {
            const font = currentSlide._asciiFont || "Slant";
            let asciiBlock: string;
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
            if (promptText)
              currentSlide.items.push({ type: "prompt", text: promptText });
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
      console.log(
        "[slide-parser] Slides 已从 Markdown 更新",
        slides.length,
        "页 —",
        new Date().toLocaleTimeString(),
      );
      return slides.length;
    } catch (e) {
      console.error("[slide-parser] 解析失败:", e);
      return 0;
    }
  };

  return {
    name: "slide-parser",
    buildStart() {
      parse();
    },
    configureServer(server: import("vite").ViteDevServer) {
      const resolvedMd = path.normalize(mdPath);
      const watchedOutlineFiles = Array.from(
        new Set(
          outlineCandidates.map((candidate) =>
            path.normalize(path.resolve(candidate)),
          ),
        ),
      );

      const isOutlineFile = (file: string) => {
        const n = path.normalize(path.resolve(file));
        return watchedOutlineFiles.includes(n);
      };

      let debounceTimer: ReturnType<typeof setTimeout> | null = null;
      const triggerReload = () => {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          debounceTimer = null;
          const count = parse() || 0;
          if (count > 0) {
            const mods = server.moduleGraph.getModulesByFile(outPath);
            if (mods) {
              for (const m of mods) server.moduleGraph.invalidateModule(m);
            }
            server.ws.send({ type: "full-reload", path: "*" });
          }
        }, 100);
      };

      // slides.json 变更时强制整页重载（静态 import 不会随 HMR 更新，必须 full-reload）
      const resolvedOut = path.normalize(outPath);
      let jsonReloadTimer: ReturnType<typeof setTimeout> | null = null;
      const reloadIfSlidesJson = (file: string) => {
        if (path.normalize(path.resolve(file)) !== resolvedOut) return;
        if (jsonReloadTimer) clearTimeout(jsonReloadTimer);
        jsonReloadTimer = setTimeout(() => {
          jsonReloadTimer = null;
          const mods = server.moduleGraph.getModulesByFile(outPath);
          if (mods) {
            for (const m of mods) server.moduleGraph.invalidateModule(m);
          }
          server.ws.send({ type: "full-reload", path: "*" });
          console.log("[slide-parser] slides.json 已更新，已触发页面重载");
        }, 150);
      };
      server.watcher.add(resolvedOut);
      server.watcher.on("change", reloadIfSlidesJson);

      // 监听大纲文件（当前文件名、历史文件名、以及项目内符号链接）。
      server.watcher.add(watchedOutlineFiles);
      server.watcher.on("change", (file: string) => {
        if (!isOutlineFile(file)) return;
        triggerReload();
      });
      server.watcher.on("add", (file: string) => {
        if (!isOutlineFile(file)) return;
        triggerReload();
      });

      // 备用：直接监听真实大纲文件（在项目外时 Vite watcher 可能不触发）
      const nodeWatchers = watchedOutlineFiles
        .filter((file) => fs.existsSync(file) && file !== resolvedMd)
        .map((file) =>
          fs.watch(file, { persistent: true }, (eventType) => {
            if (eventType === "change") triggerReload();
          }),
        );
      server.httpServer?.once("close", () => {
        for (const watcher of nodeWatchers) watcher.close();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), slideParserPlugin()],
  server: {
    open: true,
  },
});
