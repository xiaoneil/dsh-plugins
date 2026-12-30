# Conversation finder · 会话内搜索

Search the conversation you are reading, highlight every match, and move through the matches without leaving the session view.

在当前会话中搜索关键词、高亮全部匹配，并在消息之间逐个定位。

> 属于 [DSH 插件集](https://github.com/xiaoneil/dsh-plugins#readme) 的一部分，版本 **1.0.0**。

## Use · 使用

- **Open:** click the magnifier in the session header, or press the default shortcut: `Ctrl/⌘+Shift+F` on Desktop, or `Ctrl/⌘+Alt+F` on Web. The shortcut is an editable **Search current conversation** command in Keyboard shortcuts, so it can be rebound and never takes over DSH's Fork shortcut. The search bar appears above the composer and receives focus.
  **打开：** 点击会话标题栏中的放大镜按钮，或按默认快捷键：桌面端为 `Ctrl/⌘+Shift+F`，Web 端为 `Ctrl/⌘+Alt+F`。该快捷键是「键盘快捷键」中可编辑的「搜索当前对话」命令，可以改键，也不会占用 DSH 的 Fork 快捷键。搜索栏会出现在输入框上方并自动获得焦点。
- **Search:** type a keyword. Matching is literal and case-insensitive. Every visible occurrence in the current Chat transcript is highlighted; the current occurrence gets a stronger highlight and is scrolled into view. IME composition text is shown in the input, but matching and navigation wait until composition is committed, so pinyin candidates do not move the conversation.
  **搜索：** 输入关键词。匹配是字面、且不区分大小写。当前「对话」视图中所有可见匹配都会高亮，当前匹配使用更醒目的高亮并自动滚动到视野中。输入法组字中的文字会显示在输入框里，但匹配和定位会等到组字提交后再执行，因此拼音候选不会让对话视图来回跳动。
- **Navigate:** press `Enter` or the down button for the next match, and `Shift+Enter`, `F3`/`Shift+F3`, or the up button for the previous match. The counter shows the current position among all matches; while older messages are still loading it ends with `+` (for example `16 / 89+`).
  **定位：** 按 `Enter` 或向下按钮定位下一处；按 `Shift+Enter`、`F3`/`Shift+F3` 或向上按钮定位上一处。计数显示当前匹配在全部匹配中的位置；仍在加载更早消息时计数以 `+` 结尾（例如 `16 / 89+`）。
- **Close:** press `Esc` while the page has focus (including after clicking in the transcript), click the close button, or click the header magnifier again. Escape inside an unrelated modal is left to that modal. Highlights are removed when the bar closes.
  **关闭：** 页面获得焦点时按 `Esc`（包括点到对话正文之后）、点击关闭按钮，或再次点击标题栏的放大镜。其他模态框中的 Esc 仍由该模态框处理。关闭搜索栏后高亮会清除。

## Scope and behavior · 范围与行为

- The finder reads only the current session's visible text inside its Chat transcript. Other sessions, the sidebar, files, and the composer are not searched. Interactive chrome such as action buttons and footers is excluded. Content that is collapsed, hidden, or inside an unexpanded disclosure is not searched until it is shown.
- 搜索只读取当前会话「对话」记录中的可见文字；不会搜索其他会话、侧栏、文件或输入框。按钮、页脚等交互控件不计入结果；折叠、隐藏或尚未展开的内容在显示前不会被搜索到。
- When the Chat view is available, the finder loads the session's older history pages through DSH's existing session controller so matches in earlier messages can be found too. A slim progress line appears while history is loading. If loading fails, the bar keeps already found matches and offers Retry. Switching away from Chat pauses search and shows a short hint.
- 当「对话」视图可用时，搜索会通过 DSH 现有的会话控制器加载当前会话更早的历史页，以便找到更早消息中的匹配。加载期间搜索栏底部会显示细进度条；若加载失败，已找到的匹配会保留，并提供「重试」。切到其他视图后搜索会暂停并显示提示。
- The plugin runs entirely in the DSH Client. It adds no model prompts, tools, session events, third-party requests, or new network destinations; loading older messages uses DSH's existing authenticated session-history transport for the current session. Closing the plugin removes its button, bar, and shortcut registration and releases their styles and highlights.
- 插件完全运行在 DSH 客户端中，不添加模型提示词、工具、会话事件或第三方请求，也不新增网络目的地；加载更早消息时只通过 DSH 现有的、已认证的当前会话历史传输通道读取数据。关闭插件会移除它的按钮、搜索栏与快捷键注册，并清理样式和高亮。

## Limits · 限制

- Matches are literal substrings within one rendered text node; they do not span separate inline elements or paragraphs. Case-insensitive matching follows the browser's Unicode case rules. A query containing only whitespace is treated as empty; other leading or trailing spaces are matched literally.
- 匹配限定在单个已渲染的文本节点内部，不会跨越不同的内联元素或段落。大小写不敏感规则遵循浏览器的 Unicode 规则。仅含空白字符的查询视为空；其他查询中的首尾空格会按字面字符匹配。
- Loading older history can temporarily fetch several pages for very long sessions. This is existing session data for the current session only.
- 对于很长的会话，加载更早历史时可能需要拉取多页；这些数据仅属于当前会话。
- This version targets DSH `^0.4.0-rc.1` and was validated with Desktop 0.4.0-rc.2 on Windows 11. Search highlighting and scrolling intentionally cooperate with the Chat transcript's rendered DOM and its reader-scroll ownership; a future DSH release that changes those internals may require a plugin update.
- 本版本面向 DSH `^0.4.0-rc.1`，已在 Windows 11 的 Desktop 0.4.0-rc.2 上验证。高亮和滚动定位会有意与「对话」记录的渲染 DOM 及其阅读滚动所有权配合；如果后续 DSH 版本更改这些内部实现，插件可能需要更新。

## Install · 安装

Follow the full guide at [INSTALL.md](https://github.com/xiaoneil/dsh-plugins/blob/main/INSTALL.md). For a Git install from this monorepo, open DSH **Plugins → Add plugin** and enter:

完整步骤见 [INSTALL.md](https://github.com/xiaoneil/dsh-plugins/blob/main/INSTALL.md)。在 DSH 的「插件 → 添加插件」中可以直接填写：

```text
github:xiaoneil/dsh-plugins#path:/conversation-finder
```

Or clone this repository and enter the absolute path of the `conversation-finder` subdirectory in **Add plugin**. Versions of the companion plugins are listed in the [repository README](https://github.com/xiaoneil/dsh-plugins#readme).

也可以克隆仓库后在「添加插件」中填入 `conversation-finder` 子目录的绝对路径。其他插件见[仓库总览](https://github.com/xiaoneil/dsh-plugins#readme)。

## License · 许可

[MIT](https://github.com/xiaoneil/dsh-plugins/blob/main/LICENSE) © 2026 xiaoneil
