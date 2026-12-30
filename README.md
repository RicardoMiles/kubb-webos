# Kubb for LG webOS · 酷播独立版

[English](#english) · [简体中文](#简体中文) · [Download v2.0.0 / 下载安装包](https://github.com/RicardoMiles/kubb-webos/releases/tag/v2.0.0)

## English

An unofficial, remote-controlled video client for LG webOS TV 3.x. Version 2 runs search, episode selection and playback on the TV. You need a computer for sideloading only. The interface is in Simplified Chinese.

### Install and watch

1. Connect your computer and TV to the same network. Follow [LG’s Developer Mode guide](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app) to enable Developer Mode, restart the TV and turn on **Key Server**.
2. Download the IPK from [Releases](https://github.com/RicardoMiles/kubb-webos/releases/latest). Pair the TV in [webOS Dev Manager](https://github.com/webosbrew/dev-manager-desktop/releases), click **Install** and select the IPK. Version 2 updates the 1.1–1.4 remote client. The original 1.0 launcher has a separate app ID.
3. Open **酷播 · 独立版**. Pick a trending title or select **字母键盘** and enter full pinyin, for example `QINGYUNIAN`. Select **搜索**, pick a title, then choose an episode.
4. Renew Developer Mode before it expires to keep sideloaded apps installed.

| Remote | Action during playback |
| --- | --- |
| OK | Pause or resume |
| Left / Right | Seek 10 seconds |
| Down / Back | Return to the previous screen |

**最近** keeps up to 30 recent titles and resume positions on the TV. **清空记录** clears this list. **解码测试** plays an offline H.264/AAC clip with a test tone.

### Compatibility and privacy

The app sends searches and episode identifiers to `api.tripdata.app` over HTTPS. It uses only the default, unrestricted, non-VIP stream returned by the provider. Temporary media URLs are not saved. No account or desktop helper is required. Availability depends on region, provider changes and TV support for TLS and HLS. Use content you are entitled to watch.

The service was tested with Node.js 0.12.2 against live search, episode and HLS playlist responses. Desktop navigation tests used a simulated webOS bridge and a local playback sample. **Playback on physical LG hardware remains unverified.** If search fails, check the network and TV clock. If only playback fails, try **解码测试** and note the error code.

## 简体中文

这是为 LG webOS TV 3.x 开发的非官方酷播客户端。2.0 版把搜索、选集和播放都放在电视上运行。安装时需要电脑，日常使用无需电脑助手或配对码。

### 安装与使用

1. 电视和电脑连接同一局域网。按照 [LG 开发者模式指南](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app) 开启开发者模式，重启电视，再打开 **Key Server**。
2. 在 [Releases](https://github.com/RicardoMiles/kubb-webos/releases/latest) 下载 IPK。用 [webOS Dev Manager](https://github.com/webosbrew/dev-manager-desktop/releases) 配对电视，点击 **Install**，选择安装包。2.0 可覆盖安装 1.1 至 1.4 遥控版，1.0 网页启动器会单独保留。
3. 打开 **酷播 · 独立版**。直接选择热搜词，或进入 **字母键盘** 输入完整拼音，例如 `QINGYUNIAN`。选择 **搜索**，再选影片和分集。
4. 开发者模式到期前请点击 **EXTEND** 续期，避免侧载应用被卸载。

播放时按 **OK** 暂停或继续，左右键快退或快进 10 秒，按下键或返回键回到上一页。**最近** 在电视上保存最多 30 部影片的续播记录，可用 **清空记录** 删除。

### 兼容性和隐私

电视通过 HTTPS 把搜索词和分集标识发送至 `api.tripdata.app`，仅使用服务端返回的默认免费、非受限线路。无需登录，不保存临时播放链接。可用性受地区、服务端变更和电视对 TLS、HLS 的支持影响。请仅观看有权访问的内容。

已用 Node.js 0.12.2 测试真实搜索、分集和 HLS 清单请求。桌面端通过模拟 webOS 通信和本地样片测试了遥控器操作与续播。**尚未验证 LG 真机正片播放。** 搜索失败时检查网络和电视时间。若只有播放失败，请运行 **解码测试** 并记录错误码。本地样片只能检查 H.264 和 AAC 解码。

## Build and test / 构建与测试

Use the [LG webOS CLI](https://webostv.developer.lge.com/develop/tools/cli-introduction) from the repository root. 在仓库根目录运行以下命令，同时打包界面与电视服务。

```sh
ares-package -n app service
```

For development tests, use Node.js 22 or 24 and Chrome. Both tests contact the live service. The playlist test retrieves metadata only. 开发测试需要 Node.js 22 或 24 和 Chrome。两项测试均访问线上服务，清单测试不下载视频片段。

```sh
npm ci
npm run test:playlist
npm test
```

## License / 许可

[MIT](LICENSE) © 2026 RicardoMiles. Third-party services, trademarks, certificates and media remain subject to their respective terms. 第三方服务、商标、证书和媒体遵循各自的条款。
