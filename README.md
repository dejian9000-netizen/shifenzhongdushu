# shifenzhongdushu（十分钟读书）

一个面向 Codex / Agent Skills 的中文读书技能：把 EPUB、PDF、DOCX、TXT、PPTX、图片或已有读书笔记，压缩成一张适合彩色打印的高密度 A4 一页阅读总结图。

## 核心特点

- 先核对原书目录、章节与核心主张，再进行压缩总结。
- 默认输出 A4 竖版双栏彩色 PNG：`2480 × 3508 px`、`300 DPI`。
- 包含一句话总纲、全书结构、逐章速览、核心概念、适用边界、行动问题与精读顺序。
- 使用确定性的 HTML/CSS 排版密集中文，避免生成式图片模型造成错字或不可控换行。
- 自带渲染与成品规格校验脚本。

## 目录结构

```text
shifenzhongdushu/
├─ SKILL.md
├─ agents/
│  └─ openai.yaml
├─ references/
│  └─ output-contract.md
└─ scripts/
   ├─ render_a4.mjs
   └─ verify_a4.mjs
```

## 安装

将整个仓库克隆或复制到你的 Codex Skills 目录，并保留目录名 `shifenzhongdushu`。

```powershell
git clone https://github.com/dejian9000-netizen/shifenzhongdushu.git
```

重新加载 Codex 后，可以直接说：

```text
使用 shifenzhongdushu，把这本书生成一张彩色 A4 一页阅读总结。
```

## 渲染依赖

脚本需要 Node.js，以及可由 Node 加载的 `playwright` 和 `sharp`。按照 `SKILL.md` 先取得运行环境的 Node 模块目录，再设置 `NODE_PATH`：

```powershell
$env:NODE_PATH='<node_modules目录>'
node '.\scripts\render_a4.mjs' '<summary.html>' '<output.png>'
node '.\scripts\verify_a4.mjs' '<output.png>'
```

HTML 根节点必须使用 `#a4-sheet`，尺寸为 `780 × 1103 CSS px`。更完整的内容与验收标准见 [`references/output-contract.md`](references/output-contract.md)。

## 默认成品

- 文件名：`YYYYMMDD_书名_1页阅读.png`
- 版式：A4 竖版、高密度双栏、低饱和彩色分区
- 图片：PNG、`2480 × 3508 px`、`300 DPI`、不透明背景

## 内容与版权提醒

本技能用于对用户合法提供的书籍或笔记进行概括、学习与排版。请尊重原著版权，不要在仓库中提交受版权保护的原书文件、大段原文或未经授权的学习资料。

## License

本仓库当前未指定开源许可证。公开可见不代表自动授予复制、修改或再分发许可。
