import { create } from 'zustand';
import * as DocumentPicker from 'expo-document-picker';
import { storageService } from '../services/storageService';
import { AUDIO_FORMATS } from '../constants/config';

export const useLibraryStore = create((set, get) => ({
  // 播放列表
  playlists: [],
  
  // 错误信息
  error: null,

  // 初始化
  init: async () => {
    // 加载已保存的播放列表
    const playlists = await storageService.getPlaylists();
    set({ playlists });
  },

  // 创建播放列表
  createPlaylist: async (name) => {
    const { playlists } = get();
    const newPlaylist = {
      id: Date.now().toString(),
      name,
      audioFiles: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    const newPlaylists = [...playlists, newPlaylist];
    set({ playlists: newPlaylists });
    await storageService.savePlaylists(newPlaylists);
    return newPlaylist;
  },

  // 删除播放列表
  deletePlaylist: async (playlistId) => {
    const { playlists } = get();
    const newPlaylists = playlists.filter(p => p.id !== playlistId);
    set({ playlists: newPlaylists });
    await storageService.savePlaylists(newPlaylists);
  },

  // 重命名播放列表
  renamePlaylist: async (playlistId, newName) => {
    const { playlists } = get();
    const newPlaylists = playlists.map(p => 
      p.id === playlistId 
        ? { ...p, name: newName, updatedAt: new Date().toISOString() }
        : p
    );
    set({ playlists: newPlaylists });
    await storageService.savePlaylists(newPlaylists);
  },

  // 从文件选择器添加音频到播放列表
  addFilesToPlaylist: async (playlistId, audioFiles) => {
    const { playlists } = get();
    const newPlaylists = playlists.map(p => 
      p.id === playlistId 
        ? { 
            ...p, 
            audioFiles: [...p.audioFiles, ...audioFiles],
            updatedAt: new Date().toISOString()
          }
        : p
    );
    set({ playlists: newPlaylists });
    await storageService.savePlaylists(newPlaylists);
  },

  // 添加歌曲到播放列表（单首）
  addToPlaylist: async (playlistId, audioFile) => {
    const { playlists } = get();
    const newPlaylists = playlists.map(p => 
      p.id === playlistId 
        ? { 
            ...p, 
            audioFiles: [...p.audioFiles, audioFile],
            updatedAt: new Date().toISOString()
          }
        : p
    );
    set({ playlists: newPlaylists });
    await storageService.savePlaylists(newPlaylists);
  },

  // 从播放列表移除歌曲
  removeFromPlaylist: async (playlistId, audioFileId) => {
    const { playlists } = get();
    const newPlaylists = playlists.map(p => 
      p.id === playlistId 
        ? { 
            ...p, 
            audioFiles: p.audioFiles.filter(f => f.id !== audioFileId),
            updatedAt: new Date().toISOString()
          }
        : p
    );
    set({ playlists: newPlaylists });
    await storageService.savePlaylists(newPlaylists);
  },

  // 获取播放列表
  getPlaylist: (playlistId) => {
    const { playlists } = get();
    return playlists.find(p => p.id === playlistId);
  },

  // 使用文件选择器选择音频文件
  pickAudioFiles: async (options = {}) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['audio/*'],
        multiple: options.multiple !== false, // 默认允许多选
        copyToCacheDirectory: true, // 复制到缓存目录，获得持久访问权限
      });

      if (result.canceled) {
        return [];
      }

      // 处理选中的文件
      const audioFiles = result.assets.map((asset, index) => ({
        id: `${Date.now()}_${index}`,
        uri: asset.uri,
        filename: asset.name,
        title: asset.name.replace(/\.[^/.]+$/, ''), // 移除扩展名
        artist: '未知艺术家',
        album: '未知专辑',
        duration: 0, // 文件选择器无法直接获取时长，播放时会自动获取
        folderPath: asset.uri.substring(0, asset.uri.lastIndexOf('/')),
        format: asset.name.split('.').pop().toLowerCase(),
        mimeType: asset.mimeType,
        size: asset.size,
        creationTime: new Date().toISOString(),
        modificationTime: new Date().toISOString(),
      }));

      return audioFiles;
    } catch (error) {
      console.error('选择文件失败:', error);
      set({ error: error.message });
      throw error;
    }
  },

  // 验证文件是否为支持的音频格式
  isValidAudioFile: (filename) => {
    const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    return AUDIO_FORMATS.includes(ext);
  },

  // 搜索播放列表中的歌曲
  searchInPlaylist: (playlistId, query) => {
    const playlist = get().getPlaylist(playlistId);
    if (!playlist) return [];
    
    const lowerQuery = query.toLowerCase();
    return playlist.audioFiles.filter(file => {
      const title = file.title || '';
      const artist = file.artist || '';
      const album = file.album || '';
      return (
        title.toLowerCase().includes(lowerQuery) ||
        artist.toLowerCase().includes(lowerQuery) ||
        album.toLowerCase().includes(lowerQuery)
      );
    });
  },

  // 清空播放列表中的所有歌曲
  clearPlaylist: async (playlistId) => {
    const { playlists } = get();
    const newPlaylists = playlists.map(p => 
      p.id === playlistId 
        ? { 
            ...p, 
            audioFiles: [],
            updatedAt: new Date().toISOString()
          }
        : p
    );
    set({ playlists: newPlaylists });
    await storageService.savePlaylists(newPlaylists);
  },

  // 重新排序播放列表中的歌曲
  reorderPlaylist: async (playlistId, newOrder) => {
    const { playlists } = get();
    const playlist = playlists.find(p => p.id === playlistId);
    if (!playlist) return;

    // 根据新顺序重新排列歌曲
    const reorderedFiles = newOrder.map(id => 
      playlist.audioFiles.find(f => f.id === id)
    ).filter(Boolean);

    const newPlaylists = playlists.map(p => 
      p.id === playlistId 
        ? { 
            ...p, 
            audioFiles: reorderedFiles,
            updatedAt: new Date().toISOString()
          }
        : p
    );
    set({ playlists: newPlaylists });
    await storageService.savePlaylists(newPlaylists);
  },
}));