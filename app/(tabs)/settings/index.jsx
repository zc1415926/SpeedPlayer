import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  Text, 
  List, 
  Divider,
  Surface,
  IconButton,
  Button 
} from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLibraryStore } from '../../../store/libraryStore';
import { usePlayerStore } from '../../../store/playerStore';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { 
    playlists,
    pickAudioFiles,
    createPlaylist,
    addFilesToPlaylist,
  } = useLibraryStore();
  
  const { playbackSpeed, setPlaybackSpeed } = usePlayerStore();

  // 计算统计数据
  const totalSongs = playlists.reduce((acc, playlist) => acc + playlist.audioFiles.length, 0);

  const handleResetSpeed = () => {
    setPlaybackSpeed(1.0);
  };

  const handleQuickAdd = async () => {
    try {
      const audioFiles = await pickAudioFiles({ multiple: true });
      if (audioFiles.length > 0) {
        const timestamp = new Date().toLocaleString('zh-CN', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        const newPlaylist = await createPlaylist(`播放列表 ${timestamp}`);
        await addFilesToPlaylist(newPlaylist.id, audioFiles);
        Alert.alert(
          '创建成功',
          `已成功创建播放列表并添加 ${audioFiles.length} 首歌曲`
        );
      }
    } catch (error) {
      console.error('添加失败:', error);
    }
  };

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
    >
      {/* 应用信息 */}
      <Surface style={styles.header} elevation={1}>
        <IconButton
          icon="play-speed"
          size={48}
          iconColor="#6366F1"
        />
        <Text style={styles.appName}>SpeedPlayer</Text>
        <Text style={styles.appVersion}>版本 1.0.0</Text>
        <Text style={styles.appDescription}>
          专业的变速音频播放器
        </Text>
      </Surface>

      {/* 统计信息 */}
      <List.Section>
        <List.Subheader>统计</List.Subheader>
        <List.Item
          title="播放列表"
          description={`${playlists.length} 个列表`}
          left={props => <List.Icon {...props} icon="playlist-music" />}
        />
        <List.Item
          title="音频文件"
          description={`${totalSongs} 首歌曲`}
          left={props => <List.Icon {...props} icon="music" />}
        />
      </List.Section>

      <Divider />

      {/* 快速操作 */}
      <List.Section>
        <List.Subheader>快速操作</List.Subheader>
        <List.Item
          title="添加音频文件"
          description="选择文件创建新播放列表"
          left={props => <List.Icon {...props} icon="file-plus" color="#6366F1" />}
          onPress={handleQuickAdd}
        />
      </List.Section>

      <Divider />

      {/* 播放设置 */}
      <List.Section>
        <List.Subheader>播放设置</List.Subheader>
        <List.Item
          title="当前播放速度"
          description="点击重置为 1.0x"
          left={props => <List.Icon {...props} icon="play-speed" />}
          right={props => (
            <Text style={styles.speedText}>{playbackSpeed.toFixed(2)}x</Text>
          )}
          onPress={handleResetSpeed}
        />
      </List.Section>

      <Divider />

      {/* 关于 */}
      <List.Section>
        <List.Subheader>关于</List.Subheader>
        <List.Item
          title="支持的格式"
          description="MP3, M4A, FLAC, WAV, AAC, OGG, WMA, OPUS"
          left={props => <List.Icon {...props} icon="file-music" />}
        />
        <List.Item
          title="变速范围"
          description="0.25x - 3.0x (0.05 精度)"
          left={props => <List.Icon {...props} icon="speedometer" />}
        />
        <List.Item
          title="文件选择"
          description="无需媒体库权限，使用系统文件选择器"
          left={props => <List.Icon {...props} icon="folder-check" />}
        />
      </List.Section>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © 2024 SpeedPlayer. All rights reserved.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    alignItems: 'center',
    padding: 24,
    margin: 16,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 8,
  },
  appVersion: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  appDescription: {
    fontSize: 14,
    color: '#6366F1',
    marginTop: 8,
  },
  speedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});