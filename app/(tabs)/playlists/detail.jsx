import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { 
  Text, 
  IconButton, 
  Button, 
  FAB, 
  Portal, 
  Dialog,
  Card,
  Divider,
  ActivityIndicator,
  TextInput,
} from 'react-native-paper';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLibraryStore } from '../../../store/libraryStore';
import { usePlayerStore } from '../../../store/playerStore';
import AudioListItem from '../../../components/common/AudioListItem';

export default function PlaylistDetailScreen() {
  const { id } = useLocalSearchParams();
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
  } = useLibraryStore();
  const { currentTrack, loadTrack } = usePlayerStore();

  const [isAdding, setIsAdding] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [newName, setNewName] = useState('');

  const playlist = getPlaylist(id);

  // 设置导航标题
  useEffect(() => {
    if (playlist) {
      navigation.setOptions({
        headerTitle: playlist.name,
        tabBarLabel: '列表详情',
      });
    } else {
      navigation.setOptions({
        headerTitle: '播放列表详情',
        tabBarLabel: '列表详情',
      });
    }
  }, [playlist, navigation]);

  if (!playlist) {
    return (
      <View style={styles.centerContainer}>
        <Text>播放列表不存在</Text>
        <Button onPress={() => router.back()}>返回</Button>
      </View>
    );
  }

  const handlePlayTrack = (track, index) => {
    loadTrack(track, playlist.audioFiles, index);
  };

  const handleRemoveTrack = (track) => {
    Alert.alert(
      '移除歌曲',
      `确定要从播放列表中移除 "${track.title || track.filename}" 吗？`,
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '移除', 
          style: 'destructive',
          onPress: () => removeFromPlaylist(id, track.id)
        },
      ]
    );
  };

  // 添加文件到播放列表
  const handleAddFiles = async () => {
    setIsAdding(true);
    try {
      const audioFiles = await pickAudioFiles({ multiple: true });
      if (audioFiles.length > 0) {
        await addFilesToPlaylist(id, audioFiles);
        Alert.alert(
          '添加成功',
          `已成功添加 ${audioFiles.length} 首歌曲`
        );
      }
    } catch (error) {
      console.error('添加文件失败:', error);
      Alert.alert('添加失败', error.message || '无法添加音频文件');
    } finally {
      setIsAdding(false);
    }
  };

  // 清空播放列表
  const handleClearPlaylist = () => {
    setShowClearDialog(true);
  };

  const confirmClearPlaylist = async () => {
    await clearPlaylist(id);
    setShowClearDialog(false);
  };

  // 删除播放列表
  const handleDeletePlaylist = () => {
    setShowDeleteDialog(true);
  };

  const confirmDeletePlaylist = async () => {
    await deletePlaylist(id);
    setShowDeleteDialog(false);
    router.back();
  };

  // 重命名播放列表
  const handleRename = () => {
    setNewName(playlist.name);
    setShowRenameDialog(true);
  };

  const confirmRename = async () => {
    if (newName.trim() && newName.trim() !== playlist.name) {
      await renamePlaylist(id, newName.trim());
    }
    setShowRenameDialog(false);
  };

  // 播放全部
  const handlePlayAll = () => {
    if (playlist.audioFiles.length > 0) {
      handlePlayTrack(playlist.audioFiles[0], 0);
    }
  };

  return (
    <View style={styles.container}>
      {/* 顶部操作区 */}
      <Card style={styles.headerCard}>
        <Card.Content style={styles.headerContent}>
          <View style={styles.songCountContainer}>
            <Text style={styles.songCount}>{playlist.audioFiles.length}</Text>
            <Text style={styles.songCountLabel}>首歌曲</Text>
          </View>
          <View style={styles.headerActions}>
            <Button
              mode="contained"
              icon="play"
              onPress={handlePlayAll}
              disabled={playlist.audioFiles.length === 0}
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
              loading={isAdding}
            >
              添加歌曲
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* 歌曲列表 */}
      {playlist.audioFiles.length === 0 ? (
        <View style={styles.emptyContainer}>
          <IconButton icon="music-off" size={64} iconColor="#9CA3AF" />
          <Text style={styles.emptyText}>播放列表为空</Text>
          <Text style={styles.emptySubtext}>点击上方按钮添加音频文件</Text>
        </View>
      ) : (
        <FlatList
          data={playlist.audioFiles}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <AudioListItem
              audioFile={item}
              onPress={() => handlePlayTrack(item, index)}
              onOptionsPress={() => handleRemoveTrack(item)}
              isPlaying={currentTrack?.id === item.id}
            />
          )}
          contentContainerStyle={[styles.listContent, { paddingBottom: 100 + insets.bottom }]}
        />
      )}

      {/* 底部操作区 */}
      <View style={[styles.bottomActions, { paddingBottom: 16 + insets.bottom }]}>
        <Divider style={styles.divider} />
        <View style={styles.actionButtons}>
          <Button
            mode="text"
            icon="pencil"
            onPress={handleRename}
            textColor="#6366F1"
            style={styles.actionButton}
          >
            重命名
          </Button>
          <Button
            mode="text"
            icon="delete-sweep"
            onPress={handleClearPlaylist}
            disabled={playlist.audioFiles.length === 0}
            textColor="#EF4444"
            style={styles.actionButton}
          >
            清空
          </Button>
          <Button
            mode="text"
            icon="delete"
            onPress={handleDeletePlaylist}
            textColor="#EF4444"
            style={styles.actionButton}
          >
            删除
          </Button>
        </View>
      </View>

      {/* 添加中提示 */}
      {isAdding && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>正在选择文件...</Text>
        </View>
      )}

      {/* 清空确认对话框 */}
      <Portal>
        <Dialog visible={showClearDialog} onDismiss={() => setShowClearDialog(false)}>
          <Dialog.Title>清空播放列表</Dialog.Title>
          <Dialog.Content>
            <Text>确定要清空播放列表 "{playlist.name}" 中的所有歌曲吗？</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowClearDialog(false)}>取消</Button>
            <Button onPress={confirmClearPlaylist} textColor="#EF4444">清空</Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={showDeleteDialog} onDismiss={() => setShowDeleteDialog(false)}>
          <Dialog.Title>删除播放列表</Dialog.Title>
          <Dialog.Content>
            <Text>确定要删除播放列表 "{playlist.name}" 吗？此操作不可撤销。</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDeleteDialog(false)}>取消</Button>
            <Button onPress={confirmDeletePlaylist} textColor="#EF4444">删除</Button>
          </Dialog.Actions>
        </Dialog>

        {/* 重命名对话框 */}
        <Dialog visible={showRenameDialog} onDismiss={() => setShowRenameDialog(false)}>
          <Dialog.Title>重命名播放列表</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="新名称"
              value={newName}
              onChangeText={setNewName}
              mode="outlined"
              autoFocus
              placeholder={playlist.name}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowRenameDialog(false)}>取消</Button>
            <Button 
              onPress={confirmRename} 
              mode="contained"
              disabled={!newName.trim() || newName.trim() === playlist.name}
            >
              确认
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCard: {
    margin: 12,
    marginTop: 8,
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
    paddingHorizontal: 32,
    marginTop: -100,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#6B7280',
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 8,
  },
  divider: {
    marginBottom: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6366F1',
  },
});
