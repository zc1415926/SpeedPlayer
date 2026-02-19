# SpeedPlayer

一款专为 Android 平台设计的音频播放器应用，支持高精度变速播放，适合语言学习、音乐练习等场景。

## 核心功能

### 🎵 变速播放
- **0.05 步进精度**：从 0.25x 到 3.0x 任意调节
- **音调校正**：变速不变声，保持自然听感
- **实时调节**：播放过程中随时调整速度

### 📁 播放列表管理
- 创建、删除、重命名播放列表
- 从文件选择器批量添加音频文件
- 播放列表内搜索功能
- 支持多种音频格式：MP3、M4A、FLAC、WAV、AAC、OGG、WMA、OPUS

### 🎧 播放控制
- 播放/暂停/停止
- 上一首/下一首切换
- 快进/快退（10秒步进）
- 进度条拖拽定位
- 音量调节

### 🔄 播放模式
- 顺序播放
- 单曲循环
- 列表循环
- 随机播放

## 技术栈

- **框架**: React Native 0.81.5 + Expo ~54.0.33
- **路由**: Expo Router v6
- **状态管理**: Zustand v5
- **UI 组件**: React Native Paper v5 (Material Design 3)
- **音频播放**: Expo AV
- **本地存储**: AsyncStorage

## 快速开始

### 环境要求
- Node.js 18+
- npm 或 yarn
- Android Studio（用于 Android 开发）
- Expo CLI

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm start
```

### 运行 Android 应用

```bash
npm run android
```

## 项目结构

```
app/                    # 页面路由 (Expo Router)
├── (tabs)/             # 底部导航标签页
│   ├── current/        # 当前播放列表详情
│   ├── player/         # 播放器页面
│   ├── playlists/      # 播放列表管理
│   └── settings/       # 设置页面
components/             # 可复用组件
├── common/             # 通用组件
└── player/             # 播放器相关组件
store/                  # Zustand 状态管理
├── playerStore.js      # 播放器状态
└── libraryStore.js     # 媒体库状态
services/               # 服务层
├── audioService.js     # 音频播放服务
└── storageService.js   # 本地存储服务
constants/              # 常量配置
utils/                  # 工具函数
__tests__/              # 测试文件
```

## 可用脚本

| 命令 | 说明 |
|------|------|
| `npm start` | 启动 Expo 开发服务器 |
| `npm run android` | 运行 Android 应用 |
| `npm run ios` | 运行 iOS 应用（仅限 macOS） |
| `npm run web` | 运行 Web 版本 |
| `npm test` | 运行测试 |
| `npm run test:watch` | 监视模式运行测试 |
| `npm run test:coverage` | 生成测试覆盖率报告 |

## 构建发布

使用 EAS (Expo Application Services) 构建生产版本：

```bash
# 开发版本
eas build --profile development

# 预览版本
eas build --profile preview

# 生产版本
eas build --profile production
```

## 测试

项目使用 Jest + React Native Testing Library 进行测试：

```bash
# 运行所有测试
npm test

# 生成覆盖率报告
npm run test:coverage
```

## 贡献指南

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 许可证

[MIT](LICENSE)

## 致谢

- [Expo](https://expo.dev/)
- [React Native](https://reactnative.dev/)
- [React Native Paper](https://reactnativepaper.com/)
