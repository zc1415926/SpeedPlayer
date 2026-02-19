import React from 'react';
import { Tabs } from 'expo-router';
import { IconButton } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayerStore } from '../../store/playerStore';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const currentTrack = usePlayerStore((state) => state.currentTrack);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#6366F1',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          height: 64 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 8,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerShown: true,
        headerStyle: {
          backgroundColor: '#FFFFFF',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: '#E5E7EB',
        },
        headerTitleStyle: {
          fontWeight: '600',
          color: '#1F2937',
          fontSize: 16,
        },
        headerTitleAlign: 'center',
      }}
    >
      <Tabs.Screen
        name="playlists/index"
        options={{
          title: '播放列表',
          href: '/playlists',
          tabBarIcon: ({ color, size }) => (
            <IconButton icon="playlist-music" size={size} iconColor={color} />
          ),
          headerTitle: '我的播放列表',
        }}
      />
      <Tabs.Screen
        name="current/index"
        options={{
          title: '列表详细',
          href: '/current',
          tabBarIcon: ({ color, size }) => (
            <IconButton 
              icon="playlist-play" 
              size={size} 
              iconColor={color}
            />
          ),
          headerTitle: '列表详细',
        }}
      />
      <Tabs.Screen
        name="player/index"
        options={{
          title: '正在播放',
          href: currentTrack ? '/player' : null,
          tabBarIcon: ({ color, size }) => (
            <IconButton 
              icon={currentTrack ? "play-circle" : "play-circle-outline"} 
              size={size} 
              iconColor={currentTrack ? '#6366F1' : color} 
            />
          ),
          headerTitle: '正在播放',
        }}
      />
      <Tabs.Screen
        name="settings/index"
        options={{
          title: '设置',
          href: '/settings',
          tabBarIcon: ({ color, size }) => (
            <IconButton icon="cog" size={size} iconColor={color} />
          ),
          headerTitle: '设置',
        }}
      />
    </Tabs>
  );
}