# Slide 语法说明

你只需要编辑一个文件：**`slides-outline.vibe-coding.md`**。  
保存后，浏览器里的 Slides 会实时更新——不需要刷新，不需要重启。

---

## 怎么分页？

在两页之间用 `---`（三个横线，单独占一行）隔开：

```markdown
---

## 第一页的标题

---

## 第二页的标题
```

> 小技巧：如果你忘了写 `---`，系统遇到 `##` 标题时也会自动帮你开新一页。

---

## 一页里可以写什么？

每一页支持这些元素，**全部都是可选的**，写哪个就显示哪个：

```markdown
[CMD: 顶部命令行文字]
[ASCII_FONT: 字体名]
[ASCII: 大号艺术字]

## 页面标题

> 副标题（会用醒目样式高亮）

- 要点一
- 要点二
- [PROMPT: 一段可以一键复制的提示词]
```

---

## 标记详解

### 顶部命令行 `[CMD: ...]`

页面顶部会显示一行仿终端命令，并用**打字机效果**逐字显示：

```markdown
[CMD: npm run slides]
```

如果你不想显示这一行，写：

```markdown
[NO_CMD]
```

如果两个都不写，系统会自动显示一个默认命令（`cat slide_01.md`，编号对应页码）。

---

### ASCII 艺术字 `[ASCII: ...]`

在页面上显示一块超大的、像素风格的艺术字：

```markdown
[ASCII: VIBE CODING]
```

想换字体样式？在前面加一行 `[ASCII_FONT:]` 指定字体名：

```markdown
[ASCII_FONT: Pagga]
[ASCII: VIBE CODING]
```

- 不写字体名时，默认使用 `Slant` 字体
- 字体名写错了不会报错，会自动回退到默认字体
- 一页里可以写多个 `[ASCII:]`，它们会上下拼在一起
- 怎么挑字体？看 [ASCII 字体说明](ascii-fonts.md)

---

### 可复制提示词 `[PROMPT: ...]`

插入一个带复制按钮的提示词块，观众点击就能直接复制文本：

```markdown
[PROMPT: 帮我用 React 写一个 Button 组件]
```

也可以放在要点列表里：

```markdown
- [PROMPT: 帮我生成一个测试用例]
```

---

### 标题 `##`

```markdown
## 这是页面标题
```

### 副标题 `>`

```markdown
> 这是副标题，会用醒目样式显示
```

### 要点列表 `-`

```markdown
- 要点一
- 要点二
- 支持 **加粗**（显示时加粗符号会被自动去掉，视觉上和普通要点一致）
```

---

## 完整示例

把下面这段复制到你的 `slides-outline.vibe-coding.md` 里，保存后就能在浏览器里看到效果：

```markdown
---

[CMD: cat slide_01.md]
[ASCII_FONT: Slant]
[ASCII: VIBE CODING]

## 什么是 Vibe Coding

> AI 让"不能"变成了"能"

- 不是让你更快地做已经会做的事
- 而是让你开始做原来根本做不到的事
- 设计师也可以从 0 构建一个完整的产品

---

[NO_CMD]

## 工具链

- Cursor：AI IDE，带编辑器 + Agent + Browser
- Claude / GPT：驱动 Agent 的大脑
- [PROMPT: 参考最新的 Figma 插件开发指南，帮我搭一个可本地调试的插件工程]

---
```
