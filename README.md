# Vibe-slides

<p align="center">
  <img src="docs/cover.png" alt="vibe-slides 封面" width="800" />
</p>

一套用 Markdown 写文案就能驱动的**极客风格 Slides 模板**。

视觉风格是终端 / Terminal 风，自带 ASCII 艺术字、可一键复制的 Prompt 块、打字机命令行动效，还有散落在背景里的可交互图片墙。  
整个 Slides 基于 React + Vite 构建，但你日常只需要编辑一个 `.md` 文件就能控制所有内容。

---

## 环境准备

在开始之前，你的电脑需要装好以下工具：

| 工具        | 版本要求     | 说明                                                                                      |
| ----------- | ------------ | ----------------------------------------------------------------------------------------- |
| **Node.js** | 20.19 或更高 | JavaScript 运行环境。如果你没装过，去 [nodejs.org](https://nodejs.org/) 下载 LTS 版本即可 |
| **npm**     | 10 或更高    | 安装 Node.js 时会自动附带，无需单独安装                                                   |

---

## 三步跑起来

打开终端，依次执行：

```bash
# 第一步：进入主工程目录，安装依赖
cd vibe-slides && npm install

# 第二步：回到根目录，启动 Slides
cd .. && npm run slides
```

执行完后，浏览器会**自动打开** `http://localhost:5173`，你就能看到 Slides 了。

> 提示：`npm run slides` 依赖 bash 环境（macOS / Linux 自带）。如果遇到问题，可以改用 `npm --prefix ./vibe-slides run dev`。

---

## 怎么改内容？

打开根目录的 [slides-outline.vibe-coding.md](slides-outline.vibe-coding.md)，直接修改文案、保存。  
浏览器里的 Slides 会**实时刷新**，你不需要做任何其他操作。

[slides-outline.vibe-coding.md](slides-outline.vibe-coding.md) 是你日常唯一需要编辑的文件，语法很简单，详见 [Slide 语法说明](docs/slide-syntax.md)。  
除了文案，你还可以 [换背景图片](docs/assets.md) 和 [选 ASCII 艺术字体](docs/ascii-fonts.md)。

---

## 用 AI 帮你搞定一切（推荐）

如果你使用 **Cursor** 或其他 AI 编程工具，可以直接把下面这段话复制给 AI，让它帮你完成环境搭建和项目学习：

```
请帮我初始化这个仓库的本地开发环境。主工程在 vibe-slides/ 目录，需要 Node 20.19+ 和 npm 10+。帮我安装依赖并启动开发服务。如果系统不支持 bash，就用 npm --prefix ./vibe-slides run dev 启动。然后阅读 README 和 docs/ 目录里的文档，向我总结：怎么改文案、怎么换背景图、怎么选 ASCII 字体。
```

---

## 项目结构一览

你不需要理解每个文件，但知道大致结构会有帮助：

```
根目录/
├── README.md                        ← 你正在看的这个文件
├── slides-outline.vibe-coding.md    ← 【改这里】Slides 的所有文案内容
├── package.json                     ← 快捷命令（npm run slides 等）
├── .gitignore
│
├── docs/                            ← 详细说明文档
│   ├── slide-syntax.md              ← 文案怎么写、有哪些语法
│   ├── assets.md                    ← 背景图片/视频怎么换
│   └── ascii-fonts.md               ← ASCII 艺术字怎么选
│
├── .cursor/rules/                   ← Cursor AI 的分工规则（进阶）
│
└── vibe-slides/                     ← 工程代码（一般不用动）
    ├── package.json                 ← 依赖和脚本定义，npm install 装的是这个
    ├── src/
    │   ├── App.tsx                  ← 页面布局和交互逻辑
    │   ├── data/slides.json         ← 由你的 .md 文件自动生成，别手改
    │   ├── styles/                  ← 视觉样式（颜色、字体、间距等）
    │   ├── components/              ← 可复用的 UI 组件
    │   └── media/                   ← 背景图片和视频放这里
    └── scripts/                     ← 辅助脚本
```

---

## 常用命令速查

| 命令                    | 做什么                                 |
| ----------------------- | -------------------------------------- |
| `npm run slides`        | 启动 Slides 预览（会自动打开浏览器）   |
| `npm run slides:sync`   | 如果改了文案但页面没刷新，手动执行这个 |
| `npm run ascii:preview` | 生成 ASCII 字体预览页，帮你挑字体样式  |
| `npm run preview`       | 预览最终构建结果                       |

---

## 编辑器自动任务

如果你用 VS Code 或 Cursor 打开这个项目，编辑器**可能会自动启动** Slides 预览服务。  
如果你不想要这个行为，打开 `.vscode/settings.json`，把 `task.allowAutomaticTasks` 改成 `"off"` 即可。

---

## 想了解更多？

- [Slide 语法说明](docs/slide-syntax.md) — 文案怎么写，有哪些标记可以用
- [背景资源说明](docs/assets.md) — 怎么换背景图片和视频
- [ASCII 字体说明](docs/ascii-fonts.md) — 怎么挑选和使用 ASCII 艺术字体
