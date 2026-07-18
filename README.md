# Agent Lab

围绕 AI Agent 的权限、反馈与协作方式做可复现的小型实验。每篇文章对应一个独立子项目，公开实验夹具、完整提示词、脱敏日志、评分规则和结果边界。

| 子项目 | 问题 | 状态 |
| --- | --- | --- |
| [`ai-can-see-webpage`](articles/ai-can-see-webpage/) | 只读源码与浏览器反馈会怎样影响网页修复？ | 已完成 |
| [`terminal-access-boundaries`](articles/terminal-access-boundaries/) | 把终端交给 Agent 后，权限边界能否限制错误命令的影响半径？ | 已完成 |
| [`one-vs-three-agents`](articles/one-vs-three-agents/) | 同一项任务交给三个 Agent，协调成本会不会抵消并行收益？ | 已完成 |

## 快速校验

仓库只要求 Node.js 20 或更高版本，不需要安装第三方 npm 依赖。

```bash
npm test
npm run verify
```

真实 Codex 实验需要本机已安装并登录 Codex CLI。CI 只运行确定性测试、结果结构校验和隐私扫描，不调用 Codex。

```bash
npm run experiment:terminal
npm run experiment:agents
```

## 目录约定

每个 `articles/<slug>/` 都是一篇文章的证据子项目，至少包含：

- 独立 README 与实验边界；
- 可重复创建的任务夹具；
- 运行提示词与评分规则；
- 脱敏后的日志、Diff 和结构化结果。

网页视觉实验保留[在线三版本比较页](https://jamesgzm.github.io/agent-lab/ai-can-see-webpage/)。其他子项目不要求提供 Pages。

## English summary

Agent Lab is a collection of small, reproducible experiments about coding-agent permissions, runtime feedback, and multi-agent coordination. Each article has a self-contained subproject with fixtures, prompts, sanitized logs, scoring rules, and explicit limits. CI never invokes a signed-in Codex session.

## License

MIT
