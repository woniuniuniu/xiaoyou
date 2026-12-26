# 小柚网页试玩

页面与桌面版共用 KuroCat 的 3D 引擎。网站只使用当前页面的待办和互动状态，刷新后清空。查看 [原作与许可证](../NOTICE.md)。

在仓库根目录先安装依赖，再从 web 目录执行构建。使用 Node.js 24 或更新版本和 Python 3。

```sh
npm ci
cd web
node tools/build.mjs
python3 -m http.server 4328 --bind 127.0.0.1 --directory site
```

访问 <http://127.0.0.1:4328/>。构建会生成 site/assets/pet.js、图标和许可文本。发布时只需 site 中的静态文件。请保留原作者署名、原作链接与许可证，替换自己的网站地址和安装包链接。

网站代码不包含 DMG 或 EXE。仅试玩无需准备安装包。若需在 Apple 芯片 Mac 创建本地测试包，需安装 Xcode 命令行工具、Rust 和 Python 的 dmgbuild，在 web 目录运行 `bash tools/release.sh`。该脚本会编译应用、本地签名、生成磁盘映像并校验，结果放在 site/download 下。自行分发前应更新页面中对应的大小、校验值和签名说明。

可选的浏览器测试使用 Chrome 与 playwright-core。可在本地单独安装 playwright-core，或令 PLAYWRIGHT_CORE 指向其模块路径。保持预览服务器运行，在 web 目录执行 `node tools/check.cjs`。修改页面中文后，可在装有 Glow Sans SC、fontTools 和 Brotli 的 Mac 上用 `python3 tools/fonts.py` 重新生成字体子集。

Windows x64 版在 Windows 上从仓库根目录执行 `npm run tauri -- build --bundles nsis`。安装包位于 `src-tauri/target/release/bundle/nsis/`。发布前先测试安装、启动并核对第三方许可证。将安装包放入 `site/download/`，同步更新 HTML 下载地址、文件大小、签名说明和 SHA-256，以及测试中的文件名。使用 `node tools/check.cjs https://bozhufarm.com/xiaoyou/` 检查两个平台的下载内容和校验值。
