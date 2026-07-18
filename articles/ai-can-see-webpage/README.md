# AI Can See Webpage

同一个 Codex CLI、同一个任务、同一份带缺陷的网页：只读源码，和真正打开浏览器看，结果会有什么不同？

这是一次可复现的单次 A/B 实验。A 组只能阅读 HTML、CSS、JavaScript 并做静态检查；B 组可以启动网页，使用 Playwright 在桌面与移动视口操作，并用 Lighthouse 复核。两组都从提交 `5b16bdffb39a37fa37678aeabd34811c6dcc5a14` 开始，使用 `gpt-5.6-sol`、相同共同任务提示和 15 分钟上限。

> 结论不是“有浏览器必胜”。两组都修复了 7/7 个冻结缺陷；差别在收尾：源码组独立复核后 Lighthouse 为 Accessibility 95 / Best Practices 96，浏览器组依据运行反馈继续修复对比度、无障碍命名和 favicon，最终达到 100 / 100。

[打开在线比较页](https://jamesgzm.github.io/agent-lab/ai-can-see-webpage/) · [查看评分表](experiment/scorecard.md) · [查看结构化数据](experiment/results.json)

## 在线查看

比较页可以实时切换三个版本：

- [`baseline/`](baseline/)：带受控缺陷的共同基线
- [`variants/source-only/`](variants/source-only/)：只读源码组结果
- [`variants/browser-assisted/`](variants/browser-assisted/)：浏览器辅助组结果

本地启动不需要安装前端依赖：

```bash
npm run serve
```

然后打开 `http://localhost:4173/articles/ai-can-see-webpage/`。也可以在仓库根目录直接运行 `python3 -m http.server 4173`。

## 实验设计

冻结的 7 个缺陷覆盖移动端溢出、层级遮挡、状态反馈、筛选状态同步、Escape 行为、键盘焦点和颜色对比。缺陷清单在两次会话完成前保存在仓库之外，结束后才写入公开评分表。

| 控制项 | 源码组 | 浏览器组 |
| --- | --- | --- |
| 模型 | `gpt-5.6-sol` | `gpt-5.6-sol` |
| CLI | `0.145.0-alpha.18` | `0.145.0-alpha.18` |
| 初始提交 | `5b16bdff…` | `5b16bdff…` |
| 共同任务提示 | 相同 | 相同 |
| 时间上限 | 15 分钟 | 15 分钟 |
| 页面观察 | 禁止 | Playwright + Lighthouse |
| 沙箱 | workspace-write | danger-full-access |

浏览器组最初在 `workspace-write` 中无法绑定本地端口，因此该次无代码改动的尝试被作废，并以 `danger-full-access` 重跑。这个权限差异是实验偏差，不能把结果解释成严格隔离的单变量统计实验。

## 结果摘要

| 指标 | 源码组 | 浏览器组 |
| --- | ---: | ---: |
| 冻结缺陷修复 | 7 / 7 | 7 / 7 |
| 新增回归 | 0 | 0 |
| 修改文件 | 2 | 3 |
| 代码增 / 删 | +47 / -12 | +34 / -12 |
| 390px 页面宽度 | 390px | 390px |
| Lighthouse Accessibility | 95 | 100 |
| Lighthouse Best Practices | 96 | 100 |

源码组的 Lighthouse、截图与交互检查均由主流程在会话结束后统一执行，不属于 A 组可见反馈。完整数字、Token 统计、不可获得字段和判定依据见 [`experiment/results.json`](experiment/results.json)。

## 证据与目录

```text
.
├── baseline/                         # 冻结基线
├── variants/
│   ├── source-only/                  # A 组代码、截图、Lighthouse
│   └── browser-assisted/             # B 组代码、过程截图、Lighthouse
├── experiment/
│   ├── prompts/                      # 完整共同提示与分组约束
│   ├── logs/                         # 脱敏后的过程记录
│   ├── results.json                  # 机器可读结果
│   └── scorecard.md                  # 冻结缺陷与人工复核
└── ../../.github/workflows/pages.yml  # GitHub Pages 部署
```

公开日志保留命令类别、关键判断、Diff 和验证结果；本机绝对路径、无关环境信息与原始会话文件不公开。

## 实验边界

- 每组只有一次运行，不能当作统计结论。
- 只测试一个原生前端任务、一个模型和一个 CLI 版本。
- 浏览器反馈提高了可观察性，不等于模型拥有人类审美。
- Lighthouse 100 只表示本次所跑审计没有失败，不代表网页不存在可用性或设计问题。
- 没有验证 Safari、Firefox、真实移动设备、屏幕阅读器和真实用户任务。

## English summary

This repository contains a single-run A/B experiment with Codex CLI. Both runs used the same model, prompt, baseline commit, and 15-minute limit. The source-only run could inspect code but not render the page; the browser-assisted run used Playwright at 1440×900 and 390×844 plus Lighthouse. Both fixed all seven seeded defects, while browser feedback enabled a second validation loop that closed additional contrast, accessible-name, and console issues. This is reproducible evidence from one task—not a general benchmark or proof of human-like visual taste.

## License

MIT
