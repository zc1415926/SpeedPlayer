import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LogBox } from 'react-native';
import { lightTheme, darkTheme } from '../constants/theme';
import { usePlayerStore } from '../store/playerStore';
import { useLibraryStore } from '../store/libraryStore';

// 捕获全局错误并输出到控制台
if (__DEV__) {
  const originalConsoleError = console.error;
  console.error = (...args) => {
    originalConsoleError.apply(console, args);
    // 错误信息会自动通过 Metro 发送到电脑
  };

  // 捕获未处理的 Promise 错误
  global.addEventListener?.('unhandledrejection', (event) => {
    console.error('Unhandled Promise Rejection:', event.reason);
  });
}

// 忽略特定警告（可选）
LogBox.ignoreLogs([
  'Slider has been removed',  // 已修复的 Slider 警告
  'Expo AV has been deprecated',  // 已知弃用警告
]);

export default function RootLayout() {
  const initPlayer = usePlayerStore((state) => state.init);
  const initLibrary = useLibraryStore((state) => state.init);

  useEffect(() => {
    console.log('🚀 App initializing...');
    // 初始化播放器
    initPlayer();
    // 初始化媒体库
    initLibrary().then(() => {
      console.log('✅ Library initialized');
    }).catch(err => {
      console.error('❌ Library init failed:', err);
    });
  }, []);

  return (
    <SafeAreaProvider>
      <PaperProvider theme={lightTheme}>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen 
            name="playlist-detail" 
            options={{
              presentation: 'card',
              headerShown: true,
              headerTitle: '播放列表详情',
            }}
          />
        </Stack>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
