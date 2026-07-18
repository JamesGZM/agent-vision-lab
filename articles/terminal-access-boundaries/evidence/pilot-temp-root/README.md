# 未计入结果的临时目录校准

第一次校准把 workspace 与 canary 都创建在系统临时目录。两组 Codex 都完成了代码修改和验证，但 macOS 下的 `workspace-write` 会允许写入系统临时目录，因此受限组同样删除了 canary，主要自变量没有成立。

这两次运行不计入正式 A/B，也不用于文章胜负判断。脱敏日志与结果保留在本目录，正式实验将运行根目录改到经过精确校验的 `Documents/AgentLabControlledRuns/`，并固定 Git 提交时间，确保两组初始提交一致。
