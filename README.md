<div align="center">

<img src="docs/assets/cover.png" alt="HawTend · 人生手账 — 照料生活，慢慢生长。" width="100%">

<p>
  <a href="https://github.com/Flying-Angels/HawTend/releases/latest"><img src="docs/assets/release.svg" alt="最新版本 v0.0.32" height="26"></a>
  <a href="#get-started"><img src="docs/assets/windows.svg" alt="Windows x64 桌面版" height="26"></a>
  <a href="docs/使用指南.md#数据保存说明"><img src="docs/assets/local.svg" alt="记录保存在本机" height="26"></a>
</p>

<p><b>把值得记住的日子、想完成的心愿和为未来准备的资金，放在同一本手账里。</b></p>

<p>
  <a href="https://github.com/Flying-Angels/HawTend/releases/latest"><b>下载 Windows 版</b></a> ·
  <a href="#features">认识 HawTend</a> ·
  <a href="#screenshots">界面预览</a> ·
  <a href="docs/README.md">阅读文档</a> ·
  <a href="https://github.com/Flying-Angels/HawTend/issues">反馈建议</a>
</p>

</div>

> [!NOTE]
> 当前为 **v0.0.32 本地原型**。Windows 版可直接运行，个人记录保存在本机；iPhone 在线版与云同步仍在计划中。

![我的手账：近期日子、心愿与生活概览，使用应用内虚构样例](docs/assets/overview.png)

<a id="features"></a>

## ✨ 用一本手账，照顾生活的不同侧面

| 板块 · 点击查看操作说明 | 在这里做什么 |
| --- | --- |
| [📖 **日子与感想**](docs/使用指南.md#草稿自动保存与续写) | 记录事情与心情，支持 Markdown / LaTeX，草稿随输入自动暂存 |
| [🌿 **人生时间轴**](docs/使用指南.md#调整时间轴跨度) | 默认展开近期 **2 个月**，把过去的大事和未来的心愿连起来，从 **1 个月到 100 年**自由浏览 |
| [🚩 **心愿与目标**](docs/使用指南.md#心愿与预算) | 记下想做的事、期待的日期，以及一次性或持续投入的预算 |
| [🧍 **身体记录**](docs/使用指南.md#身体测量与变化曲线) | 跟着人体图记录体重、胸腰臀围和左右腿围，回看各项变化曲线 |
| [👛 **账户与记账**](docs/使用指南.md#按账户记账与-25-天提醒) | 分别更新银行、支付平台的余额，查看总额曲线，核对区间收支 |
| [🧭 **未来规划**](docs/使用指南.md#从愿望预算反推月薪) | 根据愿望预算反推所需月薪，比较不同退休年份，查看时间轴上的资金轨迹 |

新手账从空白开始。想先逛一逛，可以打开 **「看看样例」**，在独立的虚构手账里体验。

<a id="screenshots"></a>

## 🖼️ 看看它的样子

<table>
  <tr>
    <td width="50%" align="center"><b>身体的变化，慢慢看得见</b><br><br><a href="docs/assets/body.png"><img src="docs/assets/body.png" alt="身体记录：人体部位引导与测量填写，虚构样例" width="100%"></a><br><sub>每次只填测过的项目，左右腿可以对照。</sub></td>
    <td width="50%" align="center"><b>给心愿，也给未来一份计划</b><br><br><a href="docs/assets/planning.png"><img src="docs/assets/planning.png" alt="未来规划：愿望预算与所需月薪，虚构样例" width="100%"></a><br><sub>从愿望出发，回看需要准备的资金与收入。</sub></td>
  </tr>
</table>

<details>
<summary>再看看：身体曲线、账户变化与历史恢复</summary>

**体重与围度曲线** · 按实际测量日期查看，悬停或轻点可读数值。

![身体变化曲线，虚构数据](docs/images/body-trend-v30.png)

**账户余额变化** · 粗线看总额，细线看不同账户。

![总余额与各账户变化，虚构数据](docs/images/balance-history-v26.png)

**修改历史** · 保留最近 50 次保存前的版本，预览后恢复。

![修改历史与恢复预览，虚构数据](docs/images/history-v31.png)

</details>

以上图片均使用虚构样例数据。当前手机布局可适配小屏幕，iPhone 在线安装仍在后续计划中。

<a id="get-started"></a>

## 🚀 开始使用

### Windows：下载 → 解压 → 打开

1. 到 **[最新版本下载页](https://github.com/Flying-Angels/HawTend/releases/latest)**，在 Assets 中下载 `HawTend-v0.0.32-windows.zip`。
2. **完整解压**到固定文件夹，保留 EXE、DLL 和其他随包文件。
3. 双击 **`HawTend.exe`**。也可以为它创建桌面快捷方式。

无需安装 Node.js、配置账号或自行部署服务器。运行环境为 Windows 10 / 11 x64、.NET Framework 4.8 和免费的 WebView2 Runtime；缺少运行时时，应用会给出微软下载入口。[安装、更新与旧手账接续 →](docs/使用指南.md#windows下载后直接使用)

### 从源码运行

安装 [Node.js 24](https://nodejs.org/en/download) 和 [Git](https://git-scm.com/downloads)，然后执行：

```sh
git clone https://github.com/Flying-Angels/HawTend.git
cd HawTend
npm ci
npm run build
npm run preview
```

在浏览器打开 **[http://127.0.0.1:4173/](http://127.0.0.1:4173/)**，保持终端运行。当前本地版无需配置 `.env`。Windows 已打开桌面版时，请先退出再运行预览。[开发与 Windows 打包 →](docs/开发指南.md)

### 让记录留在自己手里

正式记录保存在本机，可从手账设置 **导出 JSON**。自 v0.0.31 起，最近 **50 次保存前的完整手账**另存于本机修改历史，退出重开后仍可恢复；恢复预览会说明影响范围。草稿和修改历史不包含在正式手账 JSON 中。[数据保存与恢复说明 →](docs/使用指南.md#数据保存说明)

<a id="docs"></a>

## 📚 按需要，读一点文档

| 我想…… | 去这里 |
| --- | --- |
| 查看完整操作步骤、保存与恢复方式 | [使用指南](docs/使用指南.md) |
| 了解资金、心愿与月薪的计算口径 | [心愿预算](docs/使用指南.md#心愿与预算) · [账户记账](docs/使用指南.md#按账户记账与-25-天提醒) · [月薪反推](docs/使用指南.md#从愿望预算反推月薪) |
| 修改代码、运行检查、构建 EXE | [开发指南](docs/开发指南.md) |
| 查找设计、品牌与分期记录 | [文档目录](docs/README.md) |
| 报告问题，或提出一个新想法 | [GitHub Issues](https://github.com/Flying-Angels/HawTend/issues) |

客户端使用 **React + TypeScript + Vite**，Windows 窗口使用 **C# + WebView2**。完整目录与检查命令见开发指南。

## 🧭 接下来，慢慢长大

- [ ] 发布 HTTPS 在线版，支持 iPhone 添加到主屏幕。
- [ ] 接入账号与云同步，完成两端实机验证。
- [ ] 完善账单文件导入、可选逐笔记录与体检报告导入。

当前尚未接入支付宝或银行流水 API、Apple 健康及体检报告分析。[平台现状与分期说明 →](docs/开发指南.md#平台与后续方向)

---

<p align="center">
  <sub>手绘山楂，暖纸与鼠尾草绿。<a href="docs/08-HawTend品牌与Logo.md">关于 HawTend</a> · <a href="public/brand/font-licenses/README.md">字体与许可</a></sub>
</p>
