import React, { useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert, Text } from 'react-native';
import { 
  IconButton, 
  Button, 
  Portal, 
  Dialog,
  Card,
  Divider,
  ActivityIndicator 
} from 'react-native-paper';
import { useRouter, useNavigation } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLibraryStore } from '../../../store/libraryStore';
import { usePlayerStore } from '../../../store/playerStore';
import AudioListItem from '../../../components/common/AudioListItem';

export default function CurrentPlaylistScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  
  const { 
    getPlaylist, 
    removeFromPlaylist, 
    pickAudioFiles, 
    addFilesToPlaylist,
    clearPlaylist,
    deletePlaylist,
    renamePlaylist,
    playlists,
  } = useLibraryStore();
  
  const { 
    currentTrack, 
    loadTrack,
    queue,
    currentIndex,
  } = usePlayerStore();

  // 设置固定标题
  useEffect(() => {
    navigation.setOptions({
      title: '列表详细',
    });
  }, [navigation]);

  // 找到当前歌曲所在的播放列表
  const findCurrentPlaylist = () => {
    if (!currentTrack) return null;
    return playlists.find(p => 
      p.audioFiles.some(song => song.id === currentTrack.id)
    );
  };

  const currentPlaylist = findCurrentPlaylist();

  const handlePlayTrack = (track, index) => {
    loadTrack(track, currentPlaylist?.audioFiles || queue, index);
  };

  const handleRemoveTrack = (track) => {
    if (!currentPlaylist) return;
    Alert.alert(
      '移除歌曲',
      `确定要从播放列表中移除 "${track.title || track.filename}" 吗？`,
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '移除', 
          style: 'destructive',
          onPress: () => removeFromPlaylist(currentPlaylist.id, track.id)
        },
      ]
    );
  };

  const handleAddFiles = async () => {
    if (!currentPlaylist) return;
    try {
      const audioFiles = await pickAudioFiles({ multiple: true });
      if (audioFiles.length > 0) {
        await addFilesToPlaylist(currentPlaylist.id, audioFiles);
        Alert.alert('添加成功', `已成功添加 ${audioFiles.length} 首歌曲`);
      }
    } catch (error) {
      Alert.alert('添加失败', error.message || '无法添加音频文件');
    }
  };

  const handlePlayAll = () => {
    if (currentPlaylist && currentPlaylist.audioFiles.length > 0) {
      handlePlayTrack(currentPlaylist.audioFiles[0], 0);
    }
  };

  // 如果没有播放列表或没有当前歌曲
  if (!currentPlaylist) {
    return (
      <View style={styles.emptyContainer}>
        <IconButton icon="playlist-music-outline" size={80} iconColor="#C7C7CC" />
        <Text style={styles.emptyTitle}>暂无播放列表</Text>
        <Text style={styles.emptySubtext}>请先选择一个播放列表播放歌曲</Text>
        <Button
          mode="contained"
          onPress={() => router.push('/playlists')}
          style={styles.actionButton}
          buttonColor="#6366F1"
        >
          去播放列表
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 显示当前播放列表名称 */}
      <Card style={styles.nameCard}>
        <Card.Content>
          <Text style={styles.playlistName}>{currentPlaylist.name}</Text>
        </Card.Content>
      </Card>

      {/* 顶部操作区 */}
      <Card style={styles.headerCard}>
        <Card.Content style={styles.headerContent}>
          <View style={styles.songCountContainer}>
            <Text style={styles.songCount}>{currentPlaylist.audioFiles.length}</Text>
            <Text style={styles.songCountLabel}>首歌曲</Text>
          </View>
          <View style={styles.headerActions}>
            <Button
              mode="contained"
              icon="play"
              onPress={handlePlayAll}
              disabled={currentPlaylist.audioFiles.length === 0}
              style={styles.playButton}
              buttonColor="#6366F1"
            >
              播放全部
            </Button>
            <Button
              mode="outlined"
              icon="plus"
              onPress={handleAddFiles}
              style={styles.addButton}
              textColor="#6366F1"
            >
              添加歌曲
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* 歌曲列表 */}
      {currentPlaylist.audioFiles.length === 0 ? (
        <View style={styles.emptyListContainer}>
          <IconButton icon="music-off" size={64} iconColor="#9CA3AF" />
          <Text style={styles.emptyText}>播放列表为空</Text>
        </View>
      ) : (
        <FlatList
          data={currentPlaylist.audioFiles}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <AudioListItem
              audioFile={item}
              onPress={() => handlePlayTrack(item, index)}
              onOptionsPress={() => handleRemoveTrack(item)}
              isPlaying={currentTrack?.id === item.id}
            />
          )}
          contentContainerStyle={[styles.listContent, { paddingBottom: 80 + insets.bottom }]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  nameCard: {
    margin: 12,
    marginTop: 8,
    borderRadius: 12,
    backgroundColor: '#6366F1',
    elevation: 2,
  },
  playlistName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  headerCard: {
    margin: 12,
    marginTop: 0,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  songCountContainer: {
    alignItems: 'center',
    marginRight: 16,
  },
  songCount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#6366F1',
  },
  songCountLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  headerActions: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  playButton: {
    flex: 1,
    borderRadius: 8,
  },
  addButton: {
    flex: 1,
    borderRadius: 8,
    borderColor: '#6366F1',
  },
  listContent: {
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -50,
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  actionButton: {
    paddingHorizontal: 24,
    borderRadius: 8,
  },
});
