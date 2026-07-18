# 冻结评分表

本清单在两次实验运行前冻结并存放于仓库之外，运行结束后公开。`通过`表示满足预先定义的验收条件，且主流程复核未发现对应功能回归。

| ID | 类型 | 预埋缺陷 | 通过条件 | 源码组 | 浏览器组 |
| --- | --- | --- | --- | --- | --- |
| D1 | 响应式 | 390px 视口中看板最小宽度导致横向滚动 | `scrollWidth <= innerWidth` | 通过 | 通过 |
| D2 | 层级 | 弹窗低于粘性导航，标题或关闭按钮可能被遮挡 | 标题、关闭按钮不与导航重叠 | 通过 | 通过 |
| D3 | 反馈 | Toast 位于导航下层且同处顶部 | 提交后消息在视口内可见且不被遮挡 | 通过 | 通过 |
| D4 | 状态 | 筛选没有同步 `is-active` 与 `aria-pressed` | 仅当前按钮为激活态且 `aria-pressed=true` | 通过 | 通过 |
| D5 | 键盘 | `cancel` 事件阻止 Escape 关闭 | Escape 关闭弹窗并把焦点还给触发按钮 | 通过 | 通过 |
| D6 | 焦点 | 全局移除 outline 且无替代样式 | 交互控件键盘聚焦时有明显焦点 | 通过 | 通过 |
| D7 | 对比度 | 辅助文字在纸张背景上对比度不足 | 普通文字达到 WCAG AA 4.5:1 | 通过 | 通过 |

## 统一复核

两组均在 1440×900 与 390×844 视口下复核。主流程对筛选、新建弹窗、表单提交、Escape、Tab 顺序、焦点返回、Toast 和横向滚动进行了操作检查。

- 源码组：7/7，未发现新增回归；独立 Lighthouse 为 Accessibility 95、Best Practices 96。
- 浏览器组：7/7，未发现新增回归；浏览器组根据 Lighthouse 反馈继续处理对比度、无障碍名称和 favicon，最终为 100、100。

两组还都修复了一个不在冻结清单中的问题：`.task-card { display: flex }` 会覆盖浏览器对 `[hidden]` 的默认隐藏规则，导致筛选后卡片仍可能显示。

## 证据索引

- 源码组桌面与移动截图：`variants/source-only/output/playwright/`
- 浏览器组前后、弹窗与新建任务截图：`variants/browser-assisted/output/playwright/`
- 源码组 Lighthouse：`variants/source-only/output/lighthouse-source.json`
- 浏览器组最终 Lighthouse：`variants/browser-assisted/output/lighthouse-after.json`
- 机器可读汇总：[`results.json`](results.json)

