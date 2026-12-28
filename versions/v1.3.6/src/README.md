# 咩咩音编

咩咩音编是一个基于 **Tauri 2** 的本地音乐解密 / 格式转换桌面工具，界面清爽浅色，所有处理都在本机离线完成，不上传任何数据。

> 本项目只处理你本机已经具备播放和下载条件的文件，不提供绕过会员、绕过授权或在线破解能力。

## 功能

- **手动解密**：拖入一个或多个加密音频（或 KRC 歌词）即可解密保存。
- **批量处理**：选择文件夹，一次性解密其中所有受支持音频，带实时进度。
- **歌词转换**：把酷狗 KRC 加密歌词批量转成标准 LRC 文本。
- **歌曲库**：读取酷狗本地数据库，浏览已下载歌曲的音质与密钥状态。

## 支持格式

| 平台 | 扩展名 | 说明 |
|---|---|---|
| 酷狗 | `.kgg` `.kgm` `.kgma` `.vpr` `.kge` | KGG / KGM v5 需本地 `KGMusicV3.db` 密钥；`.kge` 概念版缓存无需密钥 |
| 酷我 | `.kwm` | 文件内置密钥 |
| 网易云音乐 | `.ncm` | 文件内置密钥 |
| 网易云音乐 | `.uc` `.uc!` | 客户端缓存，固定异或混淆，离线可解 |
| QQ 音乐 | `.qmc0~8` `.qmcflac` `.qmcogg` `.tkm` | 传统 QMC |
| QQ 音乐 | `.mflac / .mgg`（旧版，密钥内嵌 QTag/V1） | 自动提取 ekey |
| QQ 音乐 | 新版 `musicex` / `.mmp4` | 需在线取 ekey，离线暂不支持 |

> 酷狗 KGG / KGM v5 需要你是酷狗会员、已在客户端下载并播放过目标歌曲（密钥写入本地数据库）。

## 开发与构建

前端为纯静态 `src/index.html`，无需前端打包；后端为 Rust / Tauri 2。

```bash
cd tauri-app
npm install
npm run dev      # 开发模式
npm run build    # 打包（NSIS 安装包 + 便携 exe）
```

本仓库配置了 GitHub Actions（`.github/workflows/build-windows.yml`），推送到 `main` 会自动在 Windows 云端编译并产出安装包 / 便携 exe 作为构建产物（Artifacts）。

## 技术栈

- Tauri 2 + Rust：解密、文件监听、数据库读取、批量转换
- Vanilla HTML/CSS/JS：单页界面
- aes / cbc / md-5 / base64：密钥派生与数据库解密
- rusqlite：读取本地 SQLite 数据库
- notify / flate2：文件监听与 KRC 解压

## 致谢与许可

解密内核参考并改造自 [Aaron-gx/KGG-Decryptor](https://github.com/Aaron-gx/KGG-Decryptor)（MIT），以及 unlock-music、takiyasha、NeteaseMusicCacheDecrypt 等开源项目。本项目以 MIT 协议开源，详见 [LICENSE](LICENSE)。
