# DSH 插件集

面向 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）的社区插件集合。**非 DeepSeek 官方项目**，由 [xiaoneil](https://github.com/xiaoneil) 维护。

本仓库当前包含三个插件：会话内搜索、会话费用估算，以及 Windows 文件链接修复。每个插件都是独立的 DSH Bundle，可以单独安装、禁用或卸载。

## 插件

| 目录 | 版本 | 功能 | 发布 |
| --- | --- | --- | --- |
| [conversation-finder](conversation-finder/README.md) | 1.0.0 | 在当前会话的「对话」视图中搜索关键词、高亮全部匹配，并在匹配之间逐个定位。 | [conversation-finder-v1.0.0](https://github.com/xiaoneil/dsh-plugins/releases/tag/conversation-finder-v1.0.0) |
| [session-cost](session-cost/README.md) | 0.1.0 | 在输入框下方的 token 用量旁显示按 DeepSeek 官方分时价估算的会话费用。 | [session-cost-v0.1.0](https://github.com/xiaoneil/dsh-plugins/releases/tag/session-cost-v0.1.0) |
| [file-link-fix](file-link-fix/README.md) | 1.0.0 | 在 Windows 上修复 Markdown 文件链接写成 `/C:/...`、`/D:/...` 时预览提示文件不存在的问题。 | [file-link-fix-v1.0.0](https://github.com/xiaoneil/dsh-plugins/releases/tag/file-link-fix-v1.0.0) |

这些包名仅供 DSH 识别，**没有发布到 npm**：

- `@local/dsh-conversation-finder`
- `@local/dsh-session-cost`
- `@local/dsh-file-link-fix`

## 安装

完整步骤、Release ZIP 安装、更新、卸载和故障排查见 [INSTALL.md](INSTALL.md)。

在 DSH Desktop 打开 **插件** → **添加插件**，可以直接填 Git 地址（每次装一个）。

```text
github:xiaoneil/dsh-plugins#path:/conversation-finder
github:xiaoneil/dsh-plugins#path:/session-cost
github:xiaoneil/dsh-plugins#path:/file-link-fix
```

因为这是一个包含三个插件的单仓库，Git 地址必须带 `#path:/`；直接安装仓库根目录不会生效。如果 DSH 所在机器访问 GitHub 不稳定，先 `git clone` 仓库，再在「添加插件」里填入对应子目录的绝对路径即可。

## 兼容性

- 各插件在 `package.json` 中声明 `engines.dsh: ^0.4.0-rc.1`。
- 这一发布版本在 **DSH Desktop 0.4.0-rc.2、Windows 11** 上加载并完成验证（2026-12-30）。Web 部署未单独做端到端验证。
- `file-link-fix` 仅针对 Windows 文件链接问题；Linux/macOS 不需要安装。
- 没有第三方 npm 依赖，不需要构建步骤。
- DSH 仍处于快速迭代阶段；升级 DSH 后，建议先确认三个插件在「插件」页面的状态。

## 仓库结构

```text
dsh-plugins/
├─ conversation-finder/   # 会话内搜索
├─ session-cost/          # 会话费用估算
├─ file-link-fix/         # Windows 文件链接修复
├─ INSTALL.md             # 安装、更新与卸载教程
├─ LICENSE
└─ README.md
```

每个插件目录自身就是一个可安装的 DSH Bundle，包含 `package.json`、`cordis.patch.yml`、Host/Client 代码、语言资源和图标（`file-link-fix` 目前只包含必要的 Host/Client 文件）。

## 开发与验证

- 在仓库根目录运行 `node session-cost/test-pricing.mjs` 可执行费用计算的定价与 fold 测试。
- 修改 JavaScript 后可用 `node --check <file>` 做语法检查。
- 本地修改插件后，在 DSH 的插件页面重新启用对应插件，或刷新/重启 DSH，让 profile 重新加载插件。
- 安装方法、版本兼容性和隐私说明见 [INSTALL.md](INSTALL.md)。

## 隐私

三个插件都不发送遥测，也不新增第三方网络请求。`conversation-finder` 和 `session-cost` 只读取当前 DSH 会话已有的数据；`file-link-fix` 只修改传给 DSH 文件预览控制器的资源地址。插件运行时继承你在 DSH 中的本机权限，安装前请自行检查源码。

## 许可

[MIT](LICENSE) © 2026 xiaoneil

---

## English overview

A small collection of community plugins for **DeepSeek Harness** (not affiliated with or endorsed by DeepSeek):

- **[Conversation finder](conversation-finder/README.md)** — search the current conversation, highlight every match, and jump between matches.
- **[Session cost estimate](session-cost/README.md)** — show an estimated session cost beside the token usage, using DeepSeek's time-of-day pricing. The figure is an estimate, not a bill.
- **[File link fix](file-link-fix/README.md)** — a Windows-only client-side workaround for chat file links written as `/C:/...` or `/D:/...`, which otherwise open a mangled path and report “file not found”.

All plugins target DSH `^0.4.0-rc.1` and were validated with DSH Desktop 0.4.0-rc.2 on Windows 11. They have no third-party runtime dependencies, require no build step, and do not add network requests or telemetry.

To install from the monorepo, open **Plugins → Add plugin** in DSH and use one of the Git specs below (one plugin at a time):

```text
github:xiaoneil/dsh-plugins#path:/conversation-finder
github:xiaoneil/dsh-plugins#path:/session-cost
github:xiaoneil/dsh-plugins#path:/file-link-fix
```

Alternatively, clone this repository and enter the absolute path of the corresponding subdirectory in **Add plugin**. See [INSTALL.md](INSTALL.md) for the full installation, update, uninstall, and troubleshooting guide (in Chinese). Licensed under [MIT](LICENSE).
