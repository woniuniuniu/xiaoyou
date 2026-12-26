<p align="center">
  <a href="https://bozhufarm.com/xiaoyou/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/neo/desktop-dark.webp">
      <img src="docs/neo/desktop-light.webp" width="100%" alt="小柚是带待办清单的桌面猫咪。图中演示了打字和喂猫功能。">
    </picture>
  </a>
</p>

<h1 align="center">小柚</h1>

<p align="center"><b>小柚是一款带待办清单的桌面猫咪。</b></p>

<p align="center">小柚是开源项目 <a href="https://github.com/qianyiai/KuroCat"><b>KuroCat</b></a> 的社区分支，由 <a href="https://www.xiaohongshu.com/user/profile/5faedce8000000000101c8a3"><b>蜗牛的科技笔记</b></a> 二次开发。</p>

<p align="center">
  <a href="https://bozhufarm.com/xiaoyou/"><b>在线试玩</b></a> ·
  <a href="https://bozhufarm.com/xiaoyou/download/Xiaoyou-arm64.dmg"><b>下载 Mac 测试版</b></a> ·
  <a href="https://bozhufarm.com/xiaoyou/download/Xiaoyou-Windows-x64-Beta-2.exe"><b>下载 Windows Beta</b></a> ·
  <a href="#怎么安装">安装</a> ·
  <a href="#问答">问答</a> ·
  <a href="https://github.com/woniuniuniu/xiaoyou/issues">反馈问题</a>
</p>

<p align="center">
  <img alt="macOS · Apple 芯片" src="https://img.shields.io/badge/macOS-Apple%20%E8%8A%AF%E7%89%87-111?style=flat-square&logo=apple&logoColor=white">
  <img alt="Windows x64 Beta" src="https://img.shields.io/badge/Windows-x64%20Beta-1175bf?style=flat-square">
  <a href="LICENSE"><img alt="MIT 开源" src="https://img.shields.io/badge/MIT-%E5%BC%80%E6%BA%90-111?style=flat-square"></a>
  <a href="https://github.com/qianyiai/KuroCat"><img alt="原作 KuroCat" src="https://img.shields.io/badge/%E5%8E%9F%E4%BD%9C-KuroCat-111?style=flat-square"></a>
</p>

<br>

<table>
<tr>
<td width="18%" align="center">
  <a href="https://github.com/qianyiai/KuroCat"><img src="docs/kurocat-icon.png" width="100" alt="原作 KuroCat 的小黑猫"></a>
</td>
<td valign="top">
  <h3>特别感谢谦一和 KuroCat 的所有贡献者</h3>
  <p>感谢你们开源 <a href="https://github.com/qianyiai/KuroCat"><b>KuroCat</b></a>。小柚沿用了原作的 3D 猫咪、键鼠互动和吃猫条的动作。</p>
  <p>我们在原作上增加了待办清单、任务奖励和四种配色的 MacBook Neo。</p>
  <p><a href="https://github.com/qianyiai/KuroCat"><b>原作仓库 ↗</b></a> · <a href="https://kurocat.org/">原作官网</a> · <a href="README.KuroCat.md">原版 README</a></p>
</td>
</tr>
</table>

<br>

## 主要功能

| 键鼠互动 | 待办清单 | 桌面活动 |
| :---: | :---: | :---: |
| <img src="web/site/assets/indigo.webp" width="240" alt="靛蓝色小柚用触控板"> | <img src="web/site/assets/lick.webp" width="240" alt="小柚抱着猫条吃"> | <img src="web/site/assets/nap.webp" width="240" alt="银色小柚蜷在键盘上睡觉"> |
| 小柚会跟着你打字。移动鼠标时，它会看向光标，用一只爪子滑动触控板。 | 清单可以自动拆分任务。完成小任务得猫条，完成大任务得罐头，都可以用来喂猫。 | 猫和电脑可以分开拖动。小柚会自己散步、跑回电脑前，或趴在键盘上睡觉。 |

[网页版](https://bozhufarm.com/xiaoyou/)可以体验打字、添加待办和喂猫。自动拆分任务和桌面活动需要安装桌面版。

## 怎么安装

### Windows 10 / 11 x64（Beta 2）

[下载 Windows 安装包](https://bozhufarm.com/xiaoyou/download/Xiaoyou-Windows-x64-Beta-2.exe)，打开后按提示安装。缺少 WebView2 时需要联网。安装包未签名，SmartScreen 可能阻止安装，请保留系统安全设置。

Windows Beta 2 支持 DeepSeek。进入「偏好设置 → 任务整理 → DeepSeek」，粘贴自己的 API Key，点击「保存并启用 DeepSeek」。升级前请先退出旧版。键鼠联动可以在记事本里试用。

### Apple 芯片 Mac

1. [下载小柚](https://bozhufarm.com/xiaoyou/download/Xiaoyou-arm64.dmg)，打开 DMG，把「小柚」拖进「应用程序」。
2. 从「应用程序」打开小柚。想让它跟着你打字，在「偏好设置 → 打字联动」里按提示开启输入监控。

> 测试版采用本地签名，尚未通过 Apple 公证，系统可能阻止启动。[查看安装说明和文件校验值](https://bozhufarm.com/xiaoyou/#help)

## 问答

<details>
<summary><b>清单能帮我拆任务吗？要花钱吗？</b></summary>

可以。比如写下「剪完这周的 Vlog」，点开任务卡片就能看步骤。默认在本机整理，免费，不用填 API Key。

启用 DeepSeek 后，新提交的任务会发给 DeepSeek，可能产生费用。密钥保存在 Windows 凭据管理器或 macOS 钥匙串里，可在「任务整理」中更换或删除。请求失败时自动在本机整理。Mac 版还可以选择 Codex。反馈问题时，请隐去密钥和个人任务。

</details>

<details>
<summary><b>不开输入监控也能用吗？</b></summary>

可以。清单、喂猫和网页试玩都可以直接用。在 Mac 上，只有让小柚跟着你在其他应用里打字，才需要开启输入监控。网页只在示例输入框里响应打字，刷新后清空任务。

</details>

<details>
<summary><b>怎么换颜色？怎么录演示？</b></summary>

打开清单右上角的「偏好设置」，选柑橘黄色、桃粉色、靛蓝色或银色，猫和电脑会一起换色。

打开「演示模式」，倒计时 10 秒后，小柚会出去散步，清单里会出现示例待办，食盒里也备好了零食。演示用的是一份独立的清单。

</details>

<details>
<summary><b>怎么从源码运行？</b></summary>

准备稳定版 Rust、Node.js 24 或更新版本和 npm。Mac 需要 Xcode 命令行工具，Windows 需要 MSVC C++ 构建工具、Windows SDK 和 WebView2。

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
| 在 Windows x64 上构建安装包 | `npm run tauri -- build --bundles nsis` |
| 在浏览器里运行试玩页 | 参考 [web/README.md](web/README.md) |

[小柚交互与清单](src/neo/) · [桌面端连接](src-tauri/src/neo.rs) · [可选的任务整理](src-tauri/src/neo_ai.rs) · [Codex 状态事件示例](docs/neo/hooks.json) · [网站源代码](web/)

</details>

## 开源与署名

小柚从 [谦一](https://github.com/qianyiai) 和 [KuroCat 贡献者](https://github.com/qianyiai/KuroCat/graphs/contributors) 的 [KuroCat 5.2.7](https://github.com/qianyiai/KuroCat/commit/39fbe798a77f52b7ea0ec449905387521b80625c) 分出。[xiaoyou](https://github.com/woniuniuniu/xiaoyou/tree/xiaoyou) 是独立维护的默认分支，[main](https://github.com/woniuniuniu/xiaoyou/tree/main) 保留创建 Fork 时的上游代码。小柚与原作团队及 Apple 无官方隶属关系。

**Copyright (c) 2026 KuroCat Contributors**<br>
原作和小柚新增代码均采用 [MIT 许可](LICENSE)。再分发时请保留版权声明和许可全文。[第三方素材与完整署名](NOTICE.md)
