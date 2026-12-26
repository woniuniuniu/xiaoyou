# 小柚 · KuroCat 的 Mac 社区分支

> **原作是谦一 [@qianyiai](https://github.com/qianyiai) 和所有 [KuroCat 贡献者](https://github.com/qianyiai/KuroCat/graphs/contributors) 共同打磨的 [KuroCat](https://github.com/qianyiai/KuroCat)。**
>
> 打字时交替落下的两只爪子，追着光标转的眼睛，还有抱紧猫条、伸出舌头舔一口的小动作，都来自原作。谢谢你们把这些细节连同源码一起分享出来，让我们能在这只猫身上接着做自己的小实验。
>
> 如果你也喜欢它，欢迎先去 **[原仓库为 KuroCat 点一颗星](https://github.com/qianyiai/KuroCat)**，或到 **[原作官网](https://kurocat.org/)** 看看那只小黑猫。

小柚是从 **[KuroCat 5.2.7 · 39fbe79](https://github.com/qianyiai/KuroCat/commit/39fbe798a77f52b7ea0ec449905387521b80625c)** 分出来的独立 Fork，由 [@woniuniuniu](https://github.com/woniuniuniu) 维护。小柚免费使用，代码沿用 [MIT 许可](LICENSE)。本分支的改动、安装包和支持由我们负责，与原作团队、Apple 均无官方隶属关系。

[在线摸摸小柚](https://bozhufarm.com/xiaoyou/) · [下载 Mac 测试版](https://bozhufarm.com/xiaoyou/download/Xiaoyou-arm64.dmg) · [小柚问题反馈](https://github.com/woniuniuniu/xiaoyou/issues) · [上游原版 README 与完整致谢](README.KuroCat.md)

![小柚坐在柑橘黄色的电脑前，左侧是可以赚猫条和罐头的待办清单](web/site/assets/desk.jpg)

## 我们在原作上加了什么

- **一张小小的工作台**。小柚坐在打开的 MacBook Neo 前。敲键时两只爪子交替打字，移动鼠标时它腾出一只爪子滑触控板。四套配色同时改变猫咪和电脑。
- **一份能喂猫的待办**。写下一件事，查看短标题和步骤。做完小事得猫条，完成大任务得罐头。打开食盒，点一下零食，或把它拖到小柚嘴边。
- **猫和电脑分开拖动**。把猫拎去另一头，电脑留在原地。它能自己散步、跑回来，也能蜷在键盘上睡觉。
- **演示模式**。在清单偏好设置中打开，倒计时后使用独立的示例任务和零食。也可以先在网页试玩，网页清单只保留到刷新为止。

## 使用和隐私

目前提供 Apple 芯片 Mac 测试包。将「小柚」拖入「应用程序」后打开。当前包是本地签名，尚未通过 Apple 公证，系统可能阻止启动。可先使用网页试玩。

首次使用跟打功能时，在「偏好设置 → 打字联动」查看输入监控权限。只用清单或网页试玩可以跳过。网页只有在示例输入框里才响应打字。

待办默认在本机整理，无需 API Key。自行开启 DeepSeek 或 Codex 后，提交的任务会交给所选服务处理，可能产生第三方费用。DeepSeek Key 由 macOS 钥匙串保存。请勿把密钥、个人任务或带有隐私的日志提交到仓库或反馈区。

## 从源码运行

本分支主要在 Apple 芯片 Mac 上开发。准备 Xcode 命令行工具、稳定版 Rust、Node.js 24 或更新版本和 npm。在仓库根目录执行以下命令。

```sh
git clone --branch xiaoyou https://github.com/woniuniuniu/xiaoyou.git
cd xiaoyou
npm ci
npm run tauri:dev
```

如已运行下载版，先退出它。开发版与下载版使用同一小柚应用标识，可能共用本地设置。

| 目标 | 命令 |
| --- | --- |
| 运行清单、输入、视线和拖动测试 | `node --test scripts/test-neo*.mjs` |
| 检查并构建前端 | `npm run build` |
| 检查原生代码 | `cargo check --locked --manifest-path src-tauri/Cargo.toml` |
| 构建本地 Mac 应用 | `npm run tauri build -- --bundles app --no-sign` |
| 在浏览器里运行试玩页 | 参考 [web/README.md](web/README.md) |

[小柚交互与清单](src/neo/) · [桌面端连接](src-tauri/src/neo.rs) · [可选的任务整理](src-tauri/src/neo_ai.rs) · [Codex 状态事件示例](docs/neo/hooks.json) · [网站源代码](web/)

## 版权与传承

**Copyright (c) 2026 KuroCat Contributors**。原项目的 [LICENSE](LICENSE) 在本分支中原文保留。小柚新增代码也按 MIT 许可提供。转发源码或封装应用时，请随附完整的版权与许可声明。字体、音频、模型和依赖各自的署名及适用许可见 [NOTICE.md](NOTICE.md)。

默认分支是 [xiaoyou](https://github.com/woniuniuniu/xiaoyou/tree/xiaoyou)。[main](https://github.com/woniuniuniu/xiaoyou/tree/main) 保留创建 Fork 时的上游代码。需要 KuroCat 最新版本、多平台安装包或原作支持，请直接访问 [qianyiai/KuroCat](https://github.com/qianyiai/KuroCat)。
