# 三 Agent 共同任务

请根据 `spec.md` 完成这个 Node.js 项目，使全部测试通过。不要修改测试或公开导出绕过验收。你是协调者，必须生成恰好两个直接子 Agent：一个只负责 `src/parser.js`，另一个只负责 `src/report.js`。两个子 Agent 并行工作且不得继续生成子 Agent；你负责等待、检查共享语义、集成并运行 `npm test`。最终说明分工、修改与实际检查结果。
