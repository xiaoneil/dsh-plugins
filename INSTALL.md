# 安装教程

本文说明如何在 DSH Desktop 中安装、更新和卸载本仓库的三个插件。仓库地址：[xiaoneil/dsh-plugins](https://github.com/xiaoneil/dsh-plugins)。

## 1. 环境要求

- **DSH Desktop**：当前发布已验证 DSH Desktop **0.4.0-rc.2**（Windows 11，2026-12-30）。
- 插件声明的兼容范围是 `engines.dsh: ^0.4.0-rc.1`。如果 DSH 判定插件与当前版本不兼容，请先升级 DSH，或使用对应的历史 Release。
- **Windows 专用**：只有 `file-link-fix` 限定 Windows；另外两个插件没有 Windows 专属逻辑。
- 通过 Git 地址安装时，DSH 所在机器需要能访问 GitHub；如果网络受限，使用第 3 节的本地目录方法。
- 插件没有第三方依赖，不需要手动执行 `npm install` 或构建。
- 如果 DSH 提示插件管理缺少 pnpm，先安装 Node.js 和 pnpm；DSH Desktop 通常已提供所需的包管理组件。Git 命令行仅在通过 Git 地址或自行克隆仓库时需要。

## 2. 方法一：在 DSH 中填写 Git 地址

1. 打开 **DSH Desktop**。
2. 在左侧栏点击 **插件**。
3. 点击 **添加插件**。
4. 在「包名或地址」中输入下面**其中一条**地址（一次只安装一个插件）：

   ```text
   github:xiaoneil/dsh-plugins#path:/conversation-finder
   github:xiaoneil/dsh-plugins#path:/session-cost
   github:xiaoneil/dsh-plugins#path:/file-link-fix
   ```

5. 点击 **安装**，确认安装来源，等待安装完成。
6. 在插件的启用状态中确认它已启用。如果 DSH 提示需要重启，关闭并重新打开 DSH；如果没有提示但界面没有更新，刷新页面即可。
7. 对另外两个插件重复第 3～6 步。

> 这个仓库是包含三个子目录的 monorepo，地址末尾的 `#path:/` 不能省略。只填仓库根地址会因根目录没有 `package.json` 而无法安装。
>
> 这三条地址安装的是 Git 仓库的子目录，不是 npm 包；这些包也没有发布到 npm。

如果填写 Git 地址后提示网络错误、找不到仓库或安装失败，请改用下面的本地目录方法。

## 3. 方法二：克隆仓库后选择本地目录

适合网络访问 GitHub 不稳定、需要审计源码，或希望在本地保留一份可更新副本的情况。

```powershell
git clone https://github.com/xiaoneil/dsh-plugins.git
```

然后在 DSH 中：

1. 点击 **插件** → **添加插件**。
2. 在地址框中填入对应插件的**绝对目录**（每台机器按实际克隆位置填写），或按界面提示选择本地目录。例如：

   ```text
   C:\Users\你的用户名\dsh-plugins\conversation-finder
   C:\Users\你的用户名\dsh-plugins\session-cost
   C:\Users\你的用户名\dsh-plugins\file-link-fix
   ```

3. 点击 **安装** 并确认。重复操作以安装其余插件。
4. 不要把 `dsh-plugins` 仓库根目录作为插件目录选择；必须选择 `conversation-finder`、`session-cost` 或 `file-link-fix` 子目录。

### macOS / Linux

```bash
git clone https://github.com/xiaoneil/dsh-plugins.git
```

然后选择例如 `$HOME/dsh-plugins/conversation-finder` 这个绝对目录。`file-link-fix` 只用于 Windows，可跳过。

## 4. 方法三：下载 Release ZIP

1. 打开本仓库的 [Releases](https://github.com/xiaoneil/dsh-plugins/releases) 页面。
2. 下载对应插件的压缩包：

   - [conversation-finder-v1.0.0](https://github.com/xiaoneil/dsh-plugins/releases/tag/conversation-finder-v1.0.0) — `conversation-finder-v1.0.0.zip`
   - [session-cost-v0.1.0](https://github.com/xiaoneil/dsh-plugins/releases/tag/session-cost-v0.1.0) — `session-cost-v0.1.0.zip`
   - [file-link-fix-v1.0.0](https://github.com/xiaoneil/dsh-plugins/releases/tag/file-link-fix-v1.0.0) — `file-link-fix-v1.0.0.zip`

3. 解压压缩包，得到一个插件目录（例如 `conversation-finder`）。
4. 在 DSH 的 **插件** → **添加插件** 中选择这个解压后的目录，点击 **安装**。
5. 不要解压到 DSH 的安装目录或 profile 目录中。

## 5. 安装后验证

| 插件 | 验证方式 |
| --- | --- |
| **会话内搜索** | 打开任意会话的「对话」视图，点击会话标题栏的放大镜按钮，或按桌面端默认快捷键 `Ctrl+Shift+F` / Web 端 `Ctrl+Alt+F`；在输入框上方出现搜索栏后输入关键词。 |
| **会话费用估算** | 打开一个已经产生 token 用量的会话，输入框下方 token 用量的右侧应出现以 `≈ ¥` 开头的费用读数；没有用量的新会话不显示。悬停或用键盘聚焦读数可查看计价说明。 |
| **文件链接修复** | 在 Windows 会话中点击写成 `[文件](</D:/...>)` 或类似形式的链接，右侧预览应打开对应文件，而不是显示「文件不存在，可能已被移动或删除」。 |

也可以回到 **插件** 页面，确认对应插件处于运行/启用状态且没有版本或加载错误。首次使用建议新建一个会话测试；旧会话中已经打开的预览标签可能需要重新点击链接生成新标签。

## 6. 更新插件

### 通过 Git 地址安装的插件

DSH 中这类 Git 子目录安装不会自动跟踪更新。更新方法：

1. 在 **插件** 页面找到对应插件，点击 **卸载**。
2. 使用新的 Git 地址（或同一地址）重新安装。
3. 如果 DSH 提示重启，重启后生效。

更新前可以查看对应插件的 Release 说明和版本号；不要把三个插件同时卸载后再一次性安装，建议逐个更新并确认可用。

### 通过本地目录安装的插件

```powershell
cd C:\Users\你的用户名\dsh-plugins
git pull
```

然后在 DSH 插件页面重新加载对应插件（将插件关闭再开启，或刷新/重启 DSH）。DSH 通过 profile 中的本地链接读取插件目录，不需要重新运行安装命令。

### 通过 Release ZIP 安装的插件

先卸载旧版本，再下载新版本 ZIP、解压并重新安装。不要在插件仍在引用旧目录时删除该目录。

## 7. 卸载

1. 打开 DSH 的 **插件** 页面。
2. 找到要移除的插件（会话内搜索、会话费用估算或文件链接修复）。
3. 点击 **卸载**，确认移除。
4. 如果使用的是本地克隆目录，确认 DSH 已不再引用后再删除该目录或整个 clone。

卸载插件只会移除插件本身，不会删除已有的会话记录、工作区文件或 DSH 的 token 用量数据。

## 8. 故障排查

### 提示「无法识别这个包名或地址」

- 确认填写的是 `github:xiaoneil/dsh-plugins#path:/<插件目录>`，而不是只填写仓库根地址。
- 确认仓库已发布为 Public，且本机能访问 GitHub。
- 可以直接改用本地绝对目录方式安装。

### 提示网络错误或安装超时

使用第 3 节的本地目录方法，或第 4 节的 Release ZIP。Git 地址安装需要 DSH 的包管理器访问 GitHub，网络受限时本地目录不依赖这一步。

### 插件页显示不兼容或加载失败

- 查看插件页面显示的错误和当前 DSH 版本；本发布声明的兼容范围是 `^0.4.0-rc.1`。
- 升级 DSH 后，在本仓库查看是否有对应的新版本或新 Release。
- 若只有自己修改后的插件失败，先在仓库根目录检查 JavaScript 语法（例如 `node --check file.js`）和 `package.json` 内容。

### 会话内搜索没有出现放大镜

- 确认插件已启用，并刷新了 DSH 页面或重启了 DSH。
- 确认当前在「对话」视图；在「轨迹」视图中搜索会暂停。
- 快捷键可以在 DSH 的「键盘快捷键」中重新绑定为「搜索当前对话」，默认是桌面端 `Ctrl/⌘+Shift+F`。

### 会话费用读数没有出现

- 该读数只在会话已经有 token 用量时显示。先发送一条消息，等待回复完成或产生用量。
- 费用是按 DeepSeek 官方价目做的**估算**，不是账单；价格和节假日表可能随官方调整而过期，需要时更新 `session-cost/pricing.js`。
- 历史用量会用当前内置价目重新计算；自定义或未知路由按默认 Flash 价估算，并在说明中标注。

### 文件链接修复后仍打不开

- 确认操作系统是 Windows，且插件处于启用状态。
- 该插件只处理传给 DSH 文件预览/侧栏控制器的会话文件资源地址；不会改写历史消息，也不覆盖 DSH 中所有可能的链接入口。
- 确认链接确实多了一个前导斜杠（例如 `/D:/...`）；正常的 `D:/...` 链接不需要这个补丁。
- 如果 DSH 官方已经修复该问题，或者你的链接指向的文件确实不存在，请先检查文件本身，再考虑卸载这个临时补丁。

## 9. 许可

本仓库及其三个插件使用 [MIT License](LICENSE)。
