# SpeedPlayer - 项目上下文指南

## 项目概述

**SpeedPlayer** 是一个基于 React Native + Expo 开发的音频播放器应用，专为 Android 平台设计。核心特色是支持**高精度播放速度调节**（0.05 步进，范围 0.25x - 3.0x），适合语言学习、音乐练习等需要变速播放的场景。

### 主要技术栈

- **框架**: React Native 0.81.5 + Expo ~54.0.33
- **路由**: Expo Router v6 (基于文件系统的路由)
- **状态管理**: Zustand v5 (轻量级状态管理)
- **UI 组件**: React Native Paper v5 (Material Design 3)
- **音频播放**: Expo AV (expo-av)
- **文件选择**: Expo Document Picker
- **本地存储**: @react-native-async-storage/async-storage
- **动画**: React Native Reanimated v4
- **图标**: React Native Vector Icons (Material Community Icons)

### 项目架构

```
app/                    # 页面路由 (Expo Router)
├── _layout.jsx         # 根布局，初始化应用
├── index.jsx           # 入口重定向
└── (tabs)/             # 底部导航标签页
    ├── _layout.jsx     # 标签页布局配置
    ├── current/        # 当前播放列表详情
    ├── player/         # 播放器页面
    ├── playlists/      # 播放列表管理
    └── settings/       # 设置页面

components/             # 可复用组件
├── common/             # 通用组件
│   └── AudioListItem.jsx
├── player/             # 播放器相关组件
│   ├── MiniPlayer.jsx
│   ├── ProgressBar.jsx
│   ├── SpeedControl.jsx
│   └── VolumeControl.jsx
└── ui/                 # UI 组件

store/                  # Zustand 状态管理
├── playerStore.js      # 播放器状态
└── libraryStore.js     # 媒体库/播放列表状态

services/               # 服务层
├── audioService.js     # 音频播放核心服务
└── storageService.js   # 本地存储服务

constants/              # 常量配置
├── config.js           # 应用配置
└── theme.js            # 主题配置

utils/                  # 工具函数
├── logger.js
└── timeFormat.js

__tests__/              # 测试文件
├── components/
├── services/
├── store/
└── utils/
```

## 核心功能

### 1. 变速播放 (核心特色)
- 支持 0.25x - 3.0x 速度调节
- 0.05 精度步进
- 音调校正（变速不变声）

### 2. 播放列表管理
- 创建/删除/重命名播放列表
- 从文件选择器添加音频文件
- 支持多选文件
- 播放列表内搜索

### 3. 播放控制
- 播放/暂停/停止
- 上一首/下一首
- 快进/快退（10秒步进）
- 进度条拖拽
- 音量控制

### 4. 播放模式
- 顺序播放
- 单曲循环
- 列表循环
- 随机播放

### 5. 支持的音频格式
MP3, M4A, FLAC, WAV, AAC, OGG, WMA, OPUS

## 常用命令

```bash
# 开发
npm start              # 启动 Expo 开发服务器
npm run android        # 运行 Android 应用
npm run ios            # 运行 iOS 应用 (仅限 macOS)
npm run web            # 运行 Web 版本

# 测试
npm test               # 运行测试
npm run test:watch     # 监视模式运行测试
npm run test:coverage  # 生成测试覆盖率报告
npm run test:verbose   # 详细输出测试信息

# EAS 构建 (Expo Application Services)
eas build --profile development   # 开发版本
eas build --profile preview       # 预览版本
eas build --profile production    # 生产版本
```

## 开发约定

### 代码风格
- 使用 JSX 文件扩展名 (.jsx)
- 函数组件 + Hooks 模式
- 异步操作使用 async/await
- 错误处理使用 try-catch

### 状态管理
- 使用 Zustand 进行全局状态管理
- `playerStore`: 管理播放器状态（播放、暂停、进度等）
- `libraryStore`: 管理媒体库（播放列表、音频文件等）
- 服务层 (`audioService`, `storageService`) 处理底层逻辑

### 组件规范
- 通用组件放在 `components/common/`
- 播放器相关组件放在 `components/player/`
- 使用 React Native Paper 组件保持 UI 一致性
- 图标使用 Material Community Icons

### 测试规范
- 测试文件放在 `__tests__/` 目录
- 使用 Jest + React Native Testing Library
- 覆盖率阈值：分支 20%，函数 40%，行数 35%

### 文件组织
- 页面放在 `app/` 目录 (Expo Router 约定)
- 路由基于文件系统自动生成
- `(tabs)` 分组表示底部导航页面

## 配置说明

### app.json
- 应用名称: SpeedPlayer
- 包名: com.speedplayer.app
- 支持平台: iOS, Android, Web
- 启用新架构 (newArchEnabled: true)

### 主题
- 亮色主题为主
- 主色调: #6366F1 (Indigo)
- 次色调: #8B5CF6 (Purple)
- 支持 Material Design 3

## 注意事项

1. **音频权限**: 应用需要存储权限来读取音频文件
2. **文件访问**: 使用文件选择器获取的 URI 需要复制到缓存目录以获得持久访问权限
3. **背景播放**: 需要配置后台模式以支持锁屏播放
4. **Android 适配**: 主要针对 Android 平台开发，iOS 适配可能需要额外调整

## 依赖更新建议

- Expo SDK 更新时需注意 breaking changes
- React Native 版本与 Expo 版本需保持兼容
- 原生模块更新后需要重新构建开发客户端
