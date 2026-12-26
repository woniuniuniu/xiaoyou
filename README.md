<p align="center">
  <a href="https://bozhufarm.com/xiaoyou/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/neo/hero-dark.webp">
      <img src="docs/neo/hero-light.webp" width="100%" alt="小柚在 MacBook Neo 上敲键盘，接着抱起猫条。你打字，它也打。你打勾，它开饭。">
    </picture>
  </a>
</p>

<h1 align="center">小柚</h1>

<p align="center"><b>一只住在 Mac 桌面上的猫。做完小事赚猫条，完成大任务赚罐头。</b></p>

<p align="center">小柚是 <a href="https://github.com/qianyiai/KuroCat"><b>KuroCat</b></a> 的社区分支，由 <a href="https://www.xiaohongshu.com/user/profile/5faedce8000000000101c8a3"><b>蜗牛的科技笔记</b></a> 二次开发。免费开源。</p>

<p align="center">
  <a href="https://bozhufarm.com/xiaoyou/"><b>在线试玩</b></a> ·
  <a href="https://bozhufarm.com/xiaoyou/download/Xiaoyou-arm64.dmg"><b>下载 Mac 测试版</b></a> ·
  <a href="#怎么安装">安装</a> ·
  <a href="#问答">问答</a> ·
  <a href="https://github.com/woniuniuniu/xiaoyou/issues">反馈问题</a>
</p>

<p align="center">
  <img alt="macOS · Apple 芯片" src="https://img.shields.io/badge/macOS-Apple%20%E8%8A%AF%E7%89%87-111?style=flat-square&logo=apple&logoColor=white">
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
  <p>两只爪子交替敲键盘，眼睛追着鼠标跑，吃猫条还会伸出小舌头。这些我最喜欢的小动作，都来自 <a href="https://github.com/qianyiai/KuroCat"><b>KuroCat</b></a>。谢谢你们把它开源。</p>
  <p>我给它配了一台 MacBook Neo，又做了一份能赚猫条的待办清单。</p>
  <p><a href="https://github.com/qianyiai/KuroCat"><b>给原作点一颗 Star ↗</b></a> · <a href="https://kurocat.org/">原作官网</a> · <a href="README.KuroCat.md">原版 README</a></p>
</td>
</tr>
</table>

<br>

## 怎么玩

| 陪你打字 | 等你喂饭 | 趴着睡觉 |
| :---: | :---: | :---: |
| <img src="web/site/assets/indigo.webp" width="240" alt="靛蓝色小柚用触控板"> | <img src="web/site/assets/lick.webp" width="240" alt="小柚抱着猫条吃"> | <img src="web/site/assets/nap.webp" width="240" alt="银色小柚蜷在键盘上睡觉"> |
| 你一动鼠标，它就腾出一只爪子滑触控板。 | 勾掉待办，打开食盒，把猫条或罐头拖到它嘴边。 | 拎走小柚，电脑留在原地。它会跑回键盘上打盹。 |

想试试？[打开网页](https://bozhufarm.com/xiaoyou/)，在「今日待办」里写一件小事，看看它的爪子。

## 怎么安装

1. [下载小柚](https://bozhufarm.com/xiaoyou/download/Xiaoyou-arm64.dmg)，打开 DMG，把「小柚」拖进「应用程序」。
2. 从「应用程序」打开小柚。想让它跟着你打字，在「偏好设置 → 打字联动」里按提示开启输入监控。

> 目前支持 **Apple 芯片 Mac**。测试版采用本地签名，尚未通过 Apple 公证，系统可能阻止启动。[查看安装说明和文件校验值](https://bozhufarm.com/xiaoyou/#help)

## 问答

<details>
<summary><b>清单能帮我拆任务吗？要花钱吗？</b></summary>

可以。比如写下「剪完这周的 Vlog」，点开任务卡片就能看步骤。默认在本机整理，免费，不用填 API Key。

如果自己接入 DeepSeek 或 Codex，新提交的任务会发给所选服务，可能产生费用。DeepSeek 密钥保存在 macOS 钥匙串里。反馈问题时，请隐去密钥和个人任务。

</details>

<details>
<summary><b>不开输入监控也能用吗？</b></summary>

可以。清单、喂猫和网页试玩都可以直接用。只有让小柚跟着你在其他应用里打字，才需要开启输入监控。网页只在示例输入框里响应打字，刷新后清空任务。

</details>

<details>
<summary><b>怎么换颜色？怎么录演示？</b></summary>

打开清单右上角的「偏好设置」，选柑橘黄色、桃粉色、靛蓝色或银色，猫和电脑会一起换色。

打开「演示模式」，倒计时 10 秒后，小柚会出去散步，清单里会出现示例待办，食盒里也备好了零食。演示用的是一份独立的清单。

</details>

<details>
<summary><b>怎么从源码运行？</b></summary>

在 Mac 上准备好 Xcode 命令行工具、稳定版 Rust、Node.js 24 或更新版本和 npm。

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

</details>

## 开源与署名

小柚从 [谦一](https://github.com/qianyiai) 和 [KuroCat 贡献者](https://github.com/qianyiai/KuroCat/graphs/contributors) 的 [KuroCat 5.2.7](https://github.com/qianyiai/KuroCat/commit/39fbe798a77f52b7ea0ec449905387521b80625c) 分出。[xiaoyou](https://github.com/woniuniuniu/xiaoyou/tree/xiaoyou) 是独立维护的默认分支，[main](https://github.com/woniuniuniu/xiaoyou/tree/main) 保留创建 Fork 时的上游代码。小柚与原作团队及 Apple 无官方隶属关系。

**Copyright (c) 2026 KuroCat Contributors**<br>
原作和小柚新增代码均采用 [MIT 许可](LICENSE)。再分发时请保留版权声明和许可全文。[第三方素材与完整署名](NOTICE.md)
