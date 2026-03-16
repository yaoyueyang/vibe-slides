# ASCII 字体说明

ASCII 艺术字是 Slides 里那些用字符拼出来的超大标题，类似这样：

```
 _   _ ___ ____  _____
| | | |_ _| __ )| ____|
| |_| || ||  _ \|  _|
 \   / | || |_) | |___
  \_/ |___|____/|_____|
```

项目内置了 **300+ 种字体样式**，你可以挑一个自己喜欢的用在 Slides 里。

---

## 怎么看有哪些字体？

在终端里执行：

```bash
npm run ascii:preview
```

然后启动 Slides（`npm run slides`），在浏览器里打开：

```
http://localhost:5173/ascii-font-preview.html
```

你会看到一个预览页，列出了所有字体的效果。每种字体的名字显示在卡片左上角。

---

## 怎么在 Slides 里用？

在预览页里找到喜欢的字体名（比如 `Pagga`），然后在 `slides-outline.vibe-coding.md` 里这样写：

```markdown
[ASCII_FONT: Pagga]
[ASCII: VIBE CODING]
```

- `[ASCII_FONT:]` 写在 `[ASCII:]` 前面，只对**同一页**的艺术字生效
- 如果不写 `[ASCII_FONT:]`，默认用 `Slant` 字体
- 字体名写错了也没关系，不会报错，会自动用回默认字体

---

## 补充说明

- 字体库来自开源项目 [figlet.js](https://github.com/patorjk/figlet.js)，已经内置在项目里，不需要额外安装
- 预览页是一个静态 HTML 文件，生成一次后就可以反复查看，不会自动更新。如果将来字体库有变化，重新跑一次 `npm run ascii:preview` 就行
