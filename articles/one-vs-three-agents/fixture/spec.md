# 功能规范

输入是按行排列的发布记录，字段格式为 `type | scope | message | author`。

- 忽略空行和去掉首尾空格后以 `#` 开头的注释。
- 每条有效记录必须恰好包含四个非空字段，否则抛出包含源行号的错误。
- `type` 与 `scope` 转为小写；`message` 折叠连续空白；`author` 只去除首尾空白。
- `type` 只允许 `feat`、`fix`、`docs`、`chore`。
- 解析结果保留从 1 开始的源行号。
- 汇总中的类型按 `feat`、`fix`、`docs`、`chore` 顺序输出，只保留出现过的类型。
- scope 和 author 去重后使用英文字符顺序排序。
- Markdown 输出格式由公开测试锁定，末尾保留一个换行。
