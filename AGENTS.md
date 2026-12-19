# 项目约定

- 版本管理：使用 Git，主分支 `main`。提交前先看 `git status --short` 和 `git diff`，保持提交小而清晰。
- 代码检索：使用 CodeGraph。涉及代码结构、符号、调用关系时，先 `codegraph status .`，再用 `codegraph explore "<query>" .` 或 MCP 的 `codegraph_explore`（传 `projectPath`）。
- `.codegraph/` 是本地生成的索引，已写入 `.gitignore`，不要提交；不要手动编辑。
- 修改源码后，若索引未自动同步，执行 `codegraph sync .`。
- 调研资料入口见 [README.md](README.md)。

