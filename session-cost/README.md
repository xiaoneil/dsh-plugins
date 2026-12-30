# 会话费用估算

在 DeepSeek Harness 会话底部的 token 用量右侧显示估算费用，例如 `≈ ¥0.1234`。鼠标悬停可查看高峰/空闲费用、token 构成和估算说明；读数可键盘聚焦，其完整说明也在无障碍名称中。

> **English summary:** Shows an estimated session cost beside the token usage in DSH. It uses DeepSeek V4.1 Flash official CNY time-of-day rates by default, judges peak/off-peak per usage record, and covers cache-hit, cache-miss, cache-write, and output tokens. The figure is an **estimate, not a bill**; unknown or third-party routes are estimated at the default Flash price. It reads existing session data, adds no network requests, and targets DSH `^0.4.0-rc.1` (validated with Desktop 0.4.0-rc.2 on Windows 11).

属于 [DSH 插件集](https://github.com/xiaoneil/dsh-plugins#readme) 的一部分，版本 **0.1.0**。

## 算法

按每条模型用量记录分别计价并累加，而不是用会话结束时的一个价格乘全部 token。

- 默认模型：**DeepSeek V4.1 Flash**（DSH 路由模型 ID：`deepseek-flash`）
- 仅在 DeepSeek 官方直连路由（`deepseek-account` / `deepseek-official`）且模型为 Flash 或 Pro 时使用对应精确价目。
- 其他未知、第三方或本地路由按默认 Flash 价格估算，并在 tooltip 中提示；即使模型名里带有 `deepseek-flash` 也仍视为默认价估算。
- 币种：人民币（CNY）
- 价格：按 DeepSeek 官方现行价目，每百万 tokens

| deepseek-flash | 输入缓存命中 | 输入缓存未命中 | 输出 |
|---|---:|---:|---:|
| 高峰 | ¥0.04 | ¥2 | ¥8 |
| 空闲 | ¥0.02 | ¥1 | ¥4 |

高峰时间为北京时间（Asia/Shanghai）周一至周五、**不含中国法定节假日**的：

- 09:00–12:00
- 14:00–18:00

其余时间，包括周末及法定节假日全天，按空闲价。时间区间左闭右开；周末调休上班仍按周末空闲计算，因为官方规则按“周一至周五”和“周末”区分。

内置 2026、2027 年中国法定节假日日期。更早/更晚日期只有周末判断，除非更新 `pricing.js` 的 `HOLIDAY_RANGES`。价目变化时同样需要更新 `pricing.js`。

### 计费公式

```text
费用（nano CNY） =
  未缓存输入 token × 缓存未命中单价
+ 缓存命中输入 token × 缓存命中单价
+ 缓存写入 token × 缓存未命中单价（保守估计）
+ 输出 token × 输出单价
```

- 单位：1 CNY = 1,000,000,000 nano CNY，累加和替换都用整数计算以避免浮点误差。
- `outputTokens` 已包含 reasoning tokens，因此不重复计费。
- 输出单价包含思考 token。
- 费用按每条 provider usage 记录**写入 DSH 会话日志的时间**判断峰谷；这是本机日志时间的估算口径，不等于请求开始时间，也不能确认与供应商账单的时段判定完全一致。09:00、12:00、14:00、18:00 边界附近的长请求可能与账单不同。
- 只统计会话日志中主循环的模型 token 用量，与内置 `tokenUsage` 同源；不含会话标题生成等旁路模型调用，也不含 DeepSeek Search/Fetch、第三方网关或云平台加价、折扣、赠送余额等。缓存写入价目未单独给出，按缓存未命中输入价保守估算。
- `deepseek-chat` / `deepseek-reasoner` 不再当作确定可用的官方别名；未知官方模型名会按默认 Flash 价估算并计入 fallback 提示。
- 历史用量用当前价目重算；不会回放过去的价目表。该数字是估算，不是账单。

## 架构

- **Host 插件** (`index.js`) 注册 `sessionCostEstimate` 会话投影。
  - `fold-core.js` 重放 `assistant/message` / `assistant/attempt` 的 provider usage。
  - 按内置 `tokenUsage` 投影相同的“同 turn+step 重换样本 / 重试开始清空 last”规则避免重复计数。
  - 跟踪 `request/header` 与 `assistant/message.source` 的 provider/model，用于选择价目表。
  - `pricing.js` 负责价目、北京时间峰谷、周末/法定节假日判断。
- **Client 插件** (`client.js`) 向 `conversation.composer.dock` 注册 `id: session-cost`、`order: 2` 的条目。
  - 内置活动统计为 order 0，内置 token 用量为 order 1，上下文占用圆环在内置 dock 之后渲染；因此费用在 token 用量右边、上下文圆环左边。
  - 通过标准 `useProjection('sessionCostEstimate')` 读取 Host 已汇总的结果，不在浏览器扫描日志。
  - 当没有用量（`totalTokens === 0`）时隐藏。
  - 使用 Harness 的主题 token、字号和 `tabular-nums` 显示；不加载任何 Harness Client 模块。

## 文件

- `pricing.js`：官方价目与峰谷判断
- `fold-core.js`：纯事件 fold
- `index.js`：Host 投影 schema 和注册
- `client.js`：底部费用显示
- `cordis.patch.yml`：插入 Host 插件条目
- `locale/*.json`：插件管理器元数据
- `icon.svg`：插件图标

## 验证

已用固定时间戳的纯函数用例验证：

- 工作日 09:00、14:00 为高峰；12:00、18:00 起为空闲
- 周末和法定节假日为空闲
- 1000 未命中输入 + 2000 缓存命中 + 500 输出在高峰应计 ¥0.00608，空闲正好半价 ¥0.00304

在插件目录中运行：

```powershell
node test-pricing.mjs
```

应输出 `pricing/fold tests passed`。测试不需要额外依赖。

## 安装与兼容性

在 DSH Desktop 打开 **插件** → **添加插件**，填写：

```text
github:xiaoneil/dsh-plugins#path:/session-cost
```

也可以克隆仓库后在「添加插件」中填入 `session-cost` 子目录的绝对路径，或下载 Release ZIP。完整步骤、更新和卸载方法见 [INSTALL.md](https://github.com/xiaoneil/dsh-plugins/blob/main/INSTALL.md)。

- 声明 `engines.dsh: ^0.4.0-rc.1`；本版本已在 Windows 11 的 Desktop 0.4.0-rc.2 中安装并激活。
- 费用是估算值，价目、节假日表以及 DSH 的投影/slot 接口可能随版本变化；升级 DSH 后请重新核验。
- 没有第三方 npm 依赖，不需要构建步骤；测试只需要 Node.js。

## 许可

[MIT](https://github.com/xiaoneil/dsh-plugins/blob/main/LICENSE) © 2026 xiaoneil
