# Roam Power Pane Zoom 分栏缩放

**写字的地方大一点，查资料的地方小一点。主页面和侧栏分开缩放，− 和 + 就在顶栏。**

![Roam Power Pane Zoom](https://raw.githubusercontent.com/dragonforce2010/roam-power-pane-zoom/main/docs/media/market.gif)

- 🔍 **两个缩放，互不影响。** 浏览器一放全放，它只放你要的那一栏。
- 🎛️ **写作、阅读、紧凑三种预设。**
- 💻 **每台设备各记各的，** 笔记本和大屏可以不一样。

▶ **[在 YouTube 看演示](https://youtu.be/4cN6sGxDxw4)** · [50 秒看完 10 个 Roam Power 插件](https://youtu.be/i9vgICCSAX0)

[English](https://github.com/dragonforce2010/roam-power-pane-zoom/blob/main/README.md)

## 细节

- **Roam 社区两次提出的需求。** 浏览器缩放与主题字号都是全局的，这里按分栏缩放。
- **控件就在眼前。** 顶栏的 `− 110% +` 控制主页面，右侧栏上方控制侧栏；点击百分比恢复 100%。
- **按设备记住。** 笔记本和大显示器需要的大小不同，默认每台设备各记各的（可选同步）。
- **稳妥。** “仅文字”模式保持布局和弹出层位置不变；打开 PDF 阅读器时自动暂停缩放。

## 安装

1. 在 Roam 左侧栏打开 **Roam Depot**。
2. 搜索 **Roam Power Pane Zoom**，点击 **Install**。
3. 设置位于 **Settings → Roam Power Pane Zoom**。

## 使用

1. 使用顶栏（主页面）和右侧栏上方的 `−` / `+`。
2. 打开 ▾ 菜单选择预设：写作、阅读、紧凑；或全部恢复。

![Roam Power Pane Zoom](https://raw.githubusercontent.com/dragonforce2010/roam-power-pane-zoom/main/docs/media/hero.png)

## 命令

- Pane Zoom: Main page / Right sidebar / Left sidebar — Zoom in / out / reset
- Pane Zoom: Reset all panes
- Pane Zoom: Preset — Writing / Reading / Dense

## 设置

- 缩放方式：整栏 / 仅文字
- 步长：10% / 5%
- 所有设备使用相同缩放
- 顶栏与侧栏控件
- 界面语言

## 隐私与数据

纯 CSS，不读写任何笔记。

## 已知限制

- 缩放会与浏览器缩放、主题字号相乘。

## 质量

使用 Roam 自带的 React 与 Blueprint（不打包 UI 框架），提供 English 与简体中文界面，适配明暗主题。禁用后它添加的一切都会被移除。经过单元测试与真实 Roam graph 中的端到端测试。

## 许可

MIT © 2026 Michael Zhang (dragonforce2010)
