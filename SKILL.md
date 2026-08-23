---
name: shifenzhongdushu
description: Use when a user provides a book or book-derived notes in EPUB, PDF, DOCX, TXT, PPTX, or images and asks for 十分钟读书, 快速阅读, A4读书笔记, 一页总结, 彩色打印稿, 1页阅读, or a printable book-summary image.
---

# 十分钟读书

## Overview

把一本书压缩成一张来源忠实、可继续精读、适合彩色打印的 A4 总结图。核心原则：先提取结构与主张，再用确定性 HTML/CSS 排版中文；不让生成式图片模型书写密集正文。

## Workflow

1. 确认书籍主来源、辅助资料和输出目录。用户已给出方向、密度或路径时直接采用；只有缺少书籍内容或输出形式无法判断时，才问一个阻塞问题。
2. 读取主来源并核对目录顺序。辅助 PPT、笔记或旧总结只用于补充组织方式；与原书冲突时以原书为准。
3. 建立内容模型：一句话总纲、3–7 个结构板块、逐章一句话、6–10 个核心概念、适用边界、5–8 个行动问题、建议精读顺序。
4. 默认采用 A4 竖版双栏：左栏约 38% 放理解框架，右栏约 62% 放章节速览；用低饱和主题色做彩色分区。
5. 创建无外部资源的独立 HTML，根节点使用 `#a4-sheet`，固定为 `780 × 1103 CSS px`。
6. 调用 `scripts/render_a4.mjs` 生成 PNG，再调用 `scripts/verify_a4.mjs` 检查规格，并用 `view_image` 检查文字截断、重叠、边距和颜色。
7. 交付可点击文件和内嵌预览，说明尺寸、DPI、文件大小及内容覆盖范围。

读取 [references/output-contract.md](references/output-contract.md) 后再开始排版。

## Source Routing

| 输入 | 必须执行 |
|---|---|
| PPTX | **REQUIRED SUB-SKILL:** Use `pptx`；提取每页文字并核对视觉结构 |
| PDF | **REQUIRED SUB-SKILL:** Use `pdf:pdf`；提取目录、章节和关键页面 |
| DOCX | **REQUIRED SUB-SKILL:** Use `documents:documents` |
| EPUB | 读取 OPF/NCX/导航目录与正文；保留原书章节顺序 |
| 图片/扫描页 | 先用 `view_image` 检查，再提取可见文字 |

如果主题涉及投资、医疗、法律或其他高风险建议，只总结作者观点，并明确时代背景与适用边界。

## Rendering

先调用工作区依赖发现工具取得 Node.js 与模块路径，再运行：

```powershell
$env:NODE_PATH='<bundled-node-modules>'
node '<skill-dir>\scripts\render_a4.mjs' '<summary.html>' '<output.png>'
node '<skill-dir>\scripts\verify_a4.mjs' '<output.png>'
```

默认文件名：`YYYYMMDD_书名_1页阅读.png`。用户指定目录时写入该目录；未指定时写入当前工作区的 `deliverables/`。

## Quick Reference

| 项目 | 默认值 |
|---|---|
| 成品 | A4 竖版 PNG，2480 × 3508，300 DPI |
| 版式 | 高密度双栏，左框架、右章节 |
| 字号 | 标题 22–24 pt；正文 7.5–8.5 pt |
| 颜色 | 每个结构板块一种低饱和主题色 |
| 内容 | 总纲、结构、逐章速览、概念、边界、行动、精读顺序 |
| 校验 | 静态内容检查＋图片规格检查＋视觉检查 |

## Example

用户提供 EPUB、分章节 PPTX 和目标目录，并要求“文字多一些、彩色打印”。以 EPUB 为主来源、PPTX 为辅助，输出高密度双栏 A4；五个 PART 分配五种主题色，补充逐章速览、批判性提醒与行动闭环，保存为 `YYYYMMDD_书名_1页阅读.png`。

## Common Mistakes

- 只依据二手 PPT 总结，没有回查原书目录。
- 用图片生成模型排密集中文，造成错字和不可控换行。
- 为填满页面不断缩小字号，却不检查实际打印可读性。
- 只检查像素尺寸，没有写入 300 DPI 或进行 `view_image` 视觉检查。
- 把作者的投资、城市、婚恋或职业观点写成普遍事实。
