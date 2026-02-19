import React, { useState } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { 
  Text, 
  FAB, 
  Portal, 
  Dialog, 
  TextInput, 
  Button,
  IconButton,
  Surface,
  TouchableRipple,
  Menu,
  Divider
} from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLibraryStore } from '../../../store/libraryStore';

export default function PlaylistsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { playlists, createPlaylist, deletePlaylist, renamePlaylist, pickAudioFiles, addFilesToPlaylist } = useLibraryStore();
  
  const [visible, setVisible] = useState(false);
  const [playlistName, setPlaylistName] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);
  
  // 重命名相关状态
  const [renameDialogVisible, setRenameDialogVisible] = useState(false);
  const [renamePlaylistId, setRenamePlaylistId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  
  // 播放列表选项菜单
  const [playlistMenuVisible, setPlaylistMenuVisible] = useState(null);

  const showDialog = () => setVisible(true);
  const hideDialog = () => {
    setVisible(false);
    setPlaylistName('');
  };
  
  const showRenameDialog = (playlist) => {
    setRenamePlaylistId(playlist.id);
    setRenameValue(playlist.name);
    setRenameDialogVisible(true);
    setPlaylistMenuVisible(null);
  };
  
  const hideRenameDialog = () => {
    setRenameDialogVisible(false);
    setRenamePlaylistId(null);
    setRenameValue('');
  };
  
  const handleRename = async () => {
    if (renameValue.trim() && renamePlaylistId) {
      await renamePlaylist(renamePlaylistId, renameValue.trim());
      hideRenameDialog();
    }
  };

  // 创建空播放列表
  const handleCreatePlaylist = async () => {
    if (playlistName.trim()) {
      await createPlaylist(playlistName.trim());
      hideDialog();
    }
  };

  // 创建播放列表并立即添加文件
  const handleCreateAndAddFiles = async () => {
    if (!playlistName.trim()) return;
    
    hideDialog();
    
    try {
      const newPlaylist = await createPlaylist(playlistName.trim());
      const audioFiles = await pickAudioFiles({ multiple: true });
      
      if (audioFiles.length > 0) {
        await addFilesToPlaylist(newPlaylist.id, audioFiles);
        Alert.alert(
          '创建成功',
          `已成功创建并添加 ${audioFiles.length} 首歌曲`
        );
      }
      
      // 跳转到列表详情标签页
      router.push('/current');
    } catch (error) {
      console.error('创建失败:', error);
      Alert.alert('创建失败', error.message || '无法创建播放列表');
    }
  };

  // 快速创建（直接选择文件）
  const handleQuickCreate = async () => {
    setMenuVisible(false);
    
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
        
        router.push('/current');
      }
    } catch (error) {
      console.error('快速创建失败:', error);
    }
  };

  const handleDeletePlaylist = (playlist) => {
    Alert.alert(
      '删除播放列表',
      `确定要删除 "${playlist.name}" 吗？`,
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '删除', 
          style: 'destructive',
          onPress: () => deletePlaylist(playlist.id)
        },
      ]
    );
  };

  const renderPlaylistItem = ({ item }) => (
    <Surface style={styles.playlistItem} elevation={1}>
      <TouchableRipple
        onPress={() => router.push({
          pathname: '/current',
          params: { id: item.id }
        })}
        style={styles.playlistContent}
      >
        <>
          <View style={styles.playlistIcon}>
            <IconButton
              icon="playlist-music"
              size={32}
              iconColor="#6366F1"
            />
          </View>
          <View style={styles.playlistInfo}>
            <Text style={styles.playlistName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.playlistCount}>
              {item.audioFiles.length} 首歌曲
            </Text>
          </View>
          <Menu
            visible={playlistMenuVisible === item.id}
            onDismiss={() => setPlaylistMenuVisible(null)}
            anchor={
              <IconButton
                icon="dots-vertical"
                size={20}
                iconColor="#9CA3AF"
                onPress={() => setPlaylistMenuVisible(item.id)}
              />
            }
          >
            <Menu.Item
              onPress={() => showRenameDialog(item)}
              title="重命名"
              leadingIcon="pencil"
            />
            <Menu.Item
              onPress={() => {
                setPlaylistMenuVisible(null);
                handleDeletePlaylist(item);
              }}
              title="删除"
              leadingIcon="delete"
              titleStyle={{ color: '#EF4444' }}
            />
          </Menu>
        </>
      </TouchableRipple>
    </Surface>
  );

  // 统计信息
  const totalSongs = playlists.reduce((acc, p) => acc + p.audioFiles.length, 0);

  return (
    <View style={styles.container}>
      {/* 统计卡片 */}
      <Surface style={styles.statsCard} elevation={1}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{playlists.length}</Text>
          <Text style={styles.statLabel}>播放列表</Text>
        </View>
        <Divider style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{totalSongs}</Text>
          <Text style={styles.statLabel}>歌曲总数</Text>
        </View>
      </Surface>

      {playlists.length === 0 ? (
        <View style={styles.emptyContainer}>
          <IconButton icon="playlist-music-outline" size={80} iconColor="#C7C7CC" />
          <Text style={styles.emptyTitle}>还没有播放列表</Text>
          <Text style={styles.emptySubtext}>点击右下角创建你的第一个播放列表</Text>
        </View>
      ) : (
        <FlatList
          data={playlists}
          keyExtractor={(item) => item.id}
          renderItem={renderPlaylistItem}
          contentContainerStyle={[styles.listContent, { paddingBottom: 100 + insets.bottom }]}
        />
      )}

      <Menu
        visible={menuVisible}
        onDismiss={() => setMenuVisible(false)}
        anchor={
          <FAB
            icon="plus"
            label="新建"
            onPress={() => setMenuVisible(true)}
            style={[styles.fab, { bottom: 16 + insets.bottom }]}
            color="#FFFFFF"
          />
        }
      >
        <Menu.Item
          onPress={() => {
            setMenuVisible(false);
            showDialog();
          }}
          title="创建空播放列表"
          leadingIcon="playlist-plus"
        />
        <Menu.Item
          onPress={handleQuickCreate}
          title="创建并添加歌曲"
          leadingIcon="file-plus"
        />
      </Menu>

      <Portal>
        <Dialog visible={visible} onDismiss={hideDialog}>
          <Dialog.Title>新建播放列表</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="播放列表名称"
              value={playlistName}
              onChangeText={setPlaylistName}
              mode="outlined"
              autoFocus
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={hideDialog}>取消</Button>
            <Button onPress={handleCreatePlaylist} mode="outlined">
              创建空的
            </Button>
            <Button 
              onPress={handleCreateAndAddFiles} 
              mode="contained"
              disabled={!playlistName.trim()}
            >
              创建并添加
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={renameDialogVisible} onDismiss={hideRenameDialog}>
          <Dialog.Title>重命名播放列表</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="新名称"
              value={renameValue}
              onChangeText={setRenameValue}
              mode="outlined"
              autoFocus
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={hideRenameDialog}>取消</Button>
            <Button 
              onPress={handleRename} 
              mode="contained"
              disabled={!renameValue.trim()}
            >
              确定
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
  statsCard: {
    flexDirection: 'row',
    margin: 12,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#6366F1',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E5E7EB',
  },
  listContent: {
    padding: 8,
  },
  playlistItem: {
    marginHorizontal: 8,
    marginVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  playlistContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 8,
  },
  playlistIcon: {
    width: 56,
    alignItems: 'center',
  },
  playlistInfo: {
    flex: 1,
    paddingVertical: 12,
  },
  playlistName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  playlistCount: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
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
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: '#6366F1',
  },
});
