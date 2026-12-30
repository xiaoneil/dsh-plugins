# File link fix · Windows 文件链接修复

A DSH client plugin that fixes file links written with an extra leading slash before a Windows drive letter, such as `</D:/path/file.py>` or `</C:/path/file.txt>`. On Windows, clicking those links normally opens a mangled path and the preview reports “File not found. It may have been moved or deleted.”

修复 Windows 下 Markdown 文件链接多写一个前导斜杠（例如 `/D:/...`、`/C:/...`）导致 DSH 预览提示“文件不存在，可能已被移动或删除”的问题。

> 这是针对 DSH 上游路径兼容性问题的临时客户端补丁，不是 DSH 官方插件。上游讨论：[deepseek-harness#15599](https://github.com/deepseek-ai/deepseek-harness/discussions/15599)。

## 问题是什么

DSH 会把消息中的本地文件链接解析为文件资源地址，再由右侧边栏打开预览。对于下面这种写法：

```markdown
[实现](</D:/document/Algorithm/example.py#L10-L20>)
```

链接的路径部分变成 `/D:/document/Algorithm/example.py`。在 Windows 上，DSH 把这个前导斜杠当作当前盘根目录，于是实际查找的位置变成类似 `C:\D:\document\Algorithm\example.py`，最终报 `workspace-file/not-found`。文件其实存在，文件路径也没有被移动。

## 插件做什么

- 在 Client 侧包装 `ctx.sidebarRight.openResource` 和 `ctx.sidebarRight.openResourceIn`。
- 在打开预览前，把会话文件资源地址中的

  `dsh-resource://file/session/<sessionId>//D:/...`

  规范化为

  `dsh-resource://file/session/<sessionId>/D:/...`

  也就是只去掉盘符前多余的一个 `/`。`C:/`、`D:/` 等任意盘符均可匹配。
- 只修改传给预览控制器的地址；不改 DSH 安装目录、不改 Markdown 原文、不改会话日志、不改磁盘上的文件。
- 正常路径、相对路径、普通 HTTP(S) 链接以及 URL 查询参数/主机参数不受影响。
- 仅处理会话作用域的 `file` 资源地址。它不重写以 `absolute` 作用域或其他形式书写的所有 Windows 路径。
- 关闭/卸载插件时还原原始预览方法，不留下持久改动。

## 安装

这是 [DSH 插件集](https://github.com/xiaoneil/dsh-plugins#readme) 的一部分，版本 **1.0.0**。

在 DSH Desktop 打开 **插件** → **添加插件**，填写：

```text
github:xiaoneil/dsh-plugins#path:/file-link-fix
```

也可以克隆仓库后在「添加插件」中填入 `dsh-plugins/file-link-fix` 子目录的绝对路径，或下载对应的 Release ZIP。完整步骤见 [INSTALL.md](https://github.com/xiaoneil/dsh-plugins/blob/main/INSTALL.md)。

安装后刷新 DSH，或按提示重启。这个插件只在 Windows 上有用，也只受影响于走文件预览/侧栏资源打开流程的链接。

## 验证

本仓库发布前，在 DSH Desktop 0.4.0-rc.2（Windows 11）的会话中实际点击了三个原本失败的文件链接，包括：

- `/D:/document/Algorithm/neuro_algorithm/.../perceiver_neural_encoder.py#L330-L418`
- `/D:/document/inference_backup/.../triple_network_lstm_config.json`
- `/C:/Users/.../triple_lstm.py#L48-L133`

三个链接均正常在右侧打开源码/JSON 预览，不再显示“文件不存在”。测试后已关闭测试时新增的标签页。

## 兼容性与限制

- `package.json` 声明 `engines.dsh: ^0.4.0-rc.1`；本版本在 **DSH Desktop 0.4.0-rc.2** 上验证。
- 只面向 Windows 的这一类写法：盘符前多一个前导 `/`。不是因为文件真的不存在、权限不足、网络盘断开或其他路径错误导致的预览失败，不在修复范围内。
- 只覆盖从 DSH 会话文件链接进入 `ctx.sidebarRight.openResource/openResourceIn` 的路径；若其他界面入口不经过这两个方法，则本补丁不会生效。
- DSH 的 Markdown 解析器或文件资源实现若在未来版本改变，这个补丁可能需要更新；官方修复该问题后建议卸载。
- 插件不访问网络、不读取或写入文件、不保存配置，也不添加模型提示词或工具。

## 文件

- `client.js`：Client 侧的地址规范化和方法包装
- `index.js`：Host 侧空入口（本插件只运行在 Client）
- `cordis.patch.yml`：向 DSH profile 插入插件条目
- `package.json`：DSH Bundle 和 Client 清单
- `README.md`：本说明

## 许可

[MIT](https://github.com/xiaoneil/dsh-plugins/blob/main/LICENSE)
