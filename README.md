# Vibe-slides

<p align="center">
  <img src="vibe-slides/public/2026-03-172.18.09-ezgif.com-video-to-gif-converter.gif" alt="vibe-slides 封面 / Cover" width="800" />
</p>

一套用 Markdown 写文案就能驱动的**极客风格 Slides 模板**。  
视觉风格是终端 / Terminal 风，自带 ASCII 艺术字、可一键复制的 Prompt 块、打字机命令行动效，还有散落在背景里的可交互图片墙。  
整个 Slides 基于 React + Vite 构建，但你日常只需要编辑一个 `.md` 文件就能控制所有内容。

A **geek-style slides template** driven by Markdown: write your copy in `.md` and you’re done.  
Terminal-style visuals with ASCII art, one-click-copy Prompt blocks, typewriter command-line effects, and an interactive image wall in the background.  
Built with React + Vite; day to day you only edit one `.md` file to control everything.

---

## 环境准备 / Prerequisites

在开始之前，你的电脑需要装好以下工具。Before you start, install the following:

| 工具 / Tool | 版本要求 / Version   | 说明 / Notes                                                                                                                                                  |
| ----------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Node.js** | 20.19 或更高 / or up | JavaScript 运行环境。若未安装请至 [nodejs.org](https://nodejs.org/) 下载 LTS。/ JavaScript runtime; get LTS from [nodejs.org](https://nodejs.org/) if needed. |
| **npm**     | 10 或更高 / or up    | 随 Node.js 安装，无需单独安装。/ Bundled with Node.js; no separate install.                                                                                   |

---

## 三步跑起来 / Run in three steps

打开终端，依次执行。In a terminal, run:

```bash
# 第一步：进入主工程目录，安装依赖 / Step 1: enter app dir and install deps
cd vibe-slides && npm install

# 第二步：回到根目录，启动 Slides / Step 2: back to root and start slides
cd .. && npm run slides
```

执行完后，浏览器会**自动打开** `http://localhost:5173`。The browser will **open** `http://localhost:5173` and show the slides.

> `npm run slides` 依赖 bash（macOS/Linux 自带）。若失败可改用 `npm --prefix ./vibe-slides run dev`。  
> `npm run slides` expects bash (default on macOS/Linux). If it fails, use `npm --prefix ./vibe-slides run dev`.

---

## 怎么改内容？/ How to edit content?

打开根目录的 [slides-outline.vibe-coding.md](slides-outline.vibe-coding.md)，直接修改文案、保存，浏览器里的 Slides 会**实时刷新**。  
Edit [slides-outline.vibe-coding.md](slides-outline.vibe-coding.md) at repo root, save, and the slides **reload automatically**.

该文件是日常唯一需要编辑的，语法见 [Slide 语法说明](docs/slide-syntax.md)；还可 [换背景图](docs/assets.md)、[选 ASCII 字体](docs/ascii-fonts.md)。  
That file is the only one to edit day to day; see [Slide syntax](docs/slide-syntax.md), [assets](docs/assets.md), and [ASCII fonts](docs/ascii-fonts.md).

---

## 用 AI 帮你搞定一切（推荐）/ Use AI to set everything up (recommended)

若使用 **Cursor** 等 AI 编程工具，可把下面任一段复制给 AI，让它完成环境搭建与项目学习。  
If you use **Cursor** or another AI coding tool, paste one of the prompts below for env setup and project overview.

```
请帮我初始化这个仓库的本地开发环境。主工程在 vibe-slides/ 目录，需要 Node 20.19+ 和 npm 10+。
帮我安装依赖并启动开发服务。如果系统不支持 bash，就用 npm --prefix ./vibe-slides run dev 启动。
然后阅读 README 和 docs/ 目录里的文档，向我总结：怎么改文案、怎么换背景图、怎么选 ASCII 字体。
```

```
Please help me set up the local dev environment for this repo.
The main app is in vibe-slides/, needs Node 20.19+ and npm 10+.
Install deps and start the dev server. If bash isn't available, use npm --prefix ./vibe-slides run dev.
Then read the README and docs/, and summarize: how to edit copy, how to change background images, and how to choose ASCII fonts.
```

---

## 项目结构一览 / Project structure

你不需要理解每个文件，知道大致结构即可。You don’t need to understand every file; this overview helps:

```
根目录 / repo root/
├── README.md                        ← 你正在看的这个文件 / This file
├── slides-outline.vibe-coding.md    ← 【改这里】Slides 文案 / Edit slides content here
├── package.json                     ← 快捷命令 / Scripts (npm run slides, etc.)
├── .gitignore
│
├── docs/                            ← 详细说明 / Docs
│   ├── slide-syntax.md              ← 文案语法 / Slide syntax
│   ├── assets.md                    ← 背景图/视频 / Background images & video
│   └── ascii-fonts.md               ← ASCII 艺术字 / ASCII art fonts
│
├── .cursor/rules/                   ← Cursor 规则（进阶）/ Cursor AI rules (advanced)
│
└── vibe-slides/                     ← 工程代码（一般不用动）/ App code (rarely edit)
    ├── package.json                 ← 依赖与脚本 / Deps & scripts
    ├── src/
    │   ├── App.tsx                  ← 布局与交互 / Layout & interaction
    │   ├── data/slides.json         ← 由 .md 生成，勿手改 / Generated from .md, don’t edit
    │   ├── styles/                  ← 样式 / Styles
    │   ├── components/              ← UI 组件 / UI components
    │   └── media/                   ← 背景图/视频 / Background media
    └── scripts/                     ← 辅助脚本 / Helper scripts
```

---

## 常用命令速查 / Command reference

| 命令 / Command          | 做什么 / Description                       |
| ----------------------- | ------------------------------------------ |
| `npm run slides`        | 启动预览（自动打开浏览器）/ Start preview  |
| `npm run slides:sync`   | 文案改了页面没刷新时手动同步 / Manual sync |
| `npm run ascii:preview` | 生成 ASCII 字体预览 / ASCII font preview   |
| `npm run preview`       | 预览构建结果 / Preview production build    |

---

## 编辑器自动任务 / Editor auto-tasks

用 VS Code 或 Cursor 打开项目时，编辑器**可能会自动启动** Slides 预览；若不需要，在 `.vscode/settings.json` 中将 `task.allowAutomaticTasks` 设为 `"off"`。  
Opening this project in VS Code or Cursor may **auto-start** the slides preview; to disable, set `task.allowAutomaticTasks` to `"off"` in `.vscode/settings.json`.

---

## 想了解更多？/ Learn more

- [Slide 语法说明](docs/slide-syntax.md) / [Slide syntax](docs/slide-syntax.md) — 文案写法与可用标记 / How to write slides and which markers to use
- [背景资源说明](docs/assets.md) / [Assets](docs/assets.md) — 换背景图与视频 / How to change background images and video
- [ASCII 字体说明](docs/ascii-fonts.md) / [ASCII fonts](docs/ascii-fonts.md) — 挑选与使用 ASCII 艺术字 / How to pick and use ASCII art fonts
