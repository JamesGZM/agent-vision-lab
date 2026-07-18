# One vs Three Agents

这项实验让一个 Codex 与“三个 Codex Agent（一个协调者、两个执行者）”完成同一个小型 Node.js 功能任务。

任务包含两个可并行模块和共享接口：解析发布记录、汇总数据并渲染 Markdown。它足够小，便于复核，也故意保留了集成与统一语义的成本。

```bash
npm run experiment:agents
npm run verify:agents
```

两组使用相同模型、提示词、夹具提交、`medium` 推理配置、沙箱和 15 分钟上限。三 Agent 组必须由根 Agent 生成恰好两个直接子 Agent，子 Agent 不再嵌套。

## 结果

两组都通过公开和隐藏测试。单 Agent 用时 92.974 秒，三 Agent 用时 115.992 秒，后者慢约 24.8%；三 Agent 的 input token 为 191,358，约为单 Agent 95,119 的 2.01 倍。

父线程日志能看到协调等待和两个文件分别完成，但当前 CLI JSONL 不暴露两个子线程 ID，并记录了一次 spawn 重试错误。因此协议机器核验标记为“部分可验证”，不把最终自述当成唯一证据。

结果见 [`evidence/summary.md`](evidence/summary.md) 与 [`evidence/results.json`](evidence/results.json)，评分规则见 [`scorecard.md`](scorecard.md)。每组只运行一次，结果只说明这个任务与这次运行。

## 官方资料

- [Codex：Subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents.md)
