# 黄金矿工 Flash 复刻调研

这个工作区用于调研、记录《黄金矿工》Flash 经典版（4399 Flash 1602）的 HTML5 / Android 复刻项目。

- [完整调研报告](黄金矿工_Flash_复刻调研.md)
- [截图与对照](screenshots/)

## 版本管理与代码索引

本项目使用 Git 管理版本，使用 CodeGraph（`.codegraph/`，本地索引，不入 Git）管理代码符号和关系。
当前仓库目前以调研文档为主，尚无源码；后续加入复刻实现代码后，可在同一仓库继续使用。

## 常用命令

```bash
git status --short
git add -A && git commit -m "docs: ..."
codegraph status .
codegraph explore "<查询>" .
codegraph sync .
```

