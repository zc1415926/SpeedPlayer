import { useLibraryStore } from '../../store/libraryStore';

// Mock expo-document-picker
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn(() => Promise.resolve({
    canceled: false,
    assets: [
      { 
        uri: 'file:///test/song1.mp3', 
        name: 'song1.mp3',
        mimeType: 'audio/mpeg',
        size: 1024,
      },
      { 
        uri: 'file:///test/song2.mp3', 
        name: 'song2.mp3',
        mimeType: 'audio/mpeg',
        size: 2048,
      },
    ],
  })),
}));

// Mock storageService
jest.mock('../../services/storageService', () => ({
  storageService: {
    getPlaylists: jest.fn(() => Promise.resolve([])),
    savePlaylists: jest.fn(() => Promise.resolve()),
  },
}));

describe('libraryStore', () => {
  beforeEach(() => {
    // 重置 store 状态
    useLibraryStore.setState({
      playlists: [],
      error: null,
    });
    
    // 清除 mock 调用记录
    jest.clearAllMocks();
  });

  describe('初始状态', () => {
    it('应该有正确的初始值', () => {
      const state = useLibraryStore.getState();
      
      expect(state.playlists).toEqual([]);
      expect(state.error).toBeNull();
    });
  });

  describe('createPlaylist', () => {
    it('应该创建新的播放列表', async () => {
      const { createPlaylist } = useLibraryStore.getState();
      
      const playlist = await createPlaylist('My Playlist');
      
      expect(playlist.name).toBe('My Playlist');
      expect(playlist.audioFiles).toEqual([]);
      expect(useLibraryStore.getState().playlists.length).toBe(1);
    });

    it('创建的播放列表应该有正确的结构', async () => {
      const { createPlaylist } = useLibraryStore.getState();
      
      const playlist = await createPlaylist('Test Playlist');
      
      expect(playlist).toHaveProperty('id');
      expect(playlist).toHaveProperty('name');
      expect(playlist).toHaveProperty('audioFiles');
      expect(playlist).toHaveProperty('createdAt');
      expect(playlist).toHaveProperty('updatedAt');
    });
  });

  describe('deletePlaylist', () => {
    it('应该删除播放列表', async () => {
      const { createPlaylist, deletePlaylist } = useLibraryStore.getState();
      
      await createPlaylist('Test Playlist');
      const playlistId = useLibraryStore.getState().playlists[0].id;
      
      await deletePlaylist(playlistId);
      
      expect(useLibraryStore.getState().playlists.length).toBe(0);
    });
  });

  describe('renamePlaylist', () => {
    it('应该重命名播放列表', async () => {
      const { createPlaylist, renamePlaylist } = useLibraryStore.getState();
      
      await createPlaylist('Old Name');
      const playlistId = useLibraryStore.getState().playlists[0].id;
      
      await renamePlaylist(playlistId, 'New Name');
      
      const playlist = useLibraryStore.getState().playlists[0];
      expect(playlist.name).toBe('New Name');
    });
  });

  describe('addToPlaylist', () => {
    it('应该添加歌曲到播放列表', async () => {
      const { createPlaylist, addToPlaylist } = useLibraryStore.getState();
      
      await createPlaylist('Test Playlist');
      const playlistId = useLibraryStore.getState().playlists[0].id;
      const track = { id: '1', title: 'Song 1', uri: 'file:///test.mp3' };
      
      await addToPlaylist(playlistId, track);
      
      const playlist = useLibraryStore.getState().playlists[0];
      expect(playlist.audioFiles.length).toBe(1);
      expect(playlist.audioFiles[0]).toEqual(track);
    });
  });

  describe('addFilesToPlaylist', () => {
    it('应该批量添加多首歌曲到播放列表', async () => {
      const { createPlaylist, addFilesToPlaylist } = useLibraryStore.getState();
      
      await createPlaylist('Test Playlist');
      const playlistId = useLibraryStore.getState().playlists[0].id;
      const tracks = [
        { id: '1', title: 'Song 1', uri: 'file:///test1.mp3' },
        { id: '2', title: 'Song 2', uri: 'file:///test2.mp3' },
      ];
      
      await addFilesToPlaylist(playlistId, tracks);
      
      const playlist = useLibraryStore.getState().playlists[0];
      expect(playlist.audioFiles.length).toBe(2);
    });
  });

  describe('removeFromPlaylist', () => {
    it('应该从播放列表移除歌曲', async () => {
      const { createPlaylist, addToPlaylist, removeFromPlaylist } = useLibraryStore.getState();
      
      await createPlaylist('Test Playlist');
      const playlistId = useLibraryStore.getState().playlists[0].id;
      const track = { id: '1', title: 'Song 1', uri: 'file:///test.mp3' };
      
      await addToPlaylist(playlistId, track);
      await removeFromPlaylist(playlistId, '1');
      
      const playlist = useLibraryStore.getState().playlists[0];
      expect(playlist.audioFiles.length).toBe(0);
    });
  });

  describe('getPlaylist', () => {
    it('应该获取指定的播放列表', async () => {
      const { createPlaylist, getPlaylist } = useLibraryStore.getState();
      
      await createPlaylist('Test Playlist');
      const playlistId = useLibraryStore.getState().playlists[0].id;
      
      const playlist = getPlaylist(playlistId);
      
      expect(playlist).toBeDefined();
      expect(playlist.name).toBe('Test Playlist');
    });

    it('不存在时应该返回 undefined', () => {
      const { getPlaylist } = useLibraryStore.getState();
      
      const playlist = getPlaylist('non-existent-id');
      
      expect(playlist).toBeUndefined();
    });
  });

  describe('pickAudioFiles', () => {
    it('应该调用文件选择器并返回格式化的音频文件', async () => {
      const { pickAudioFiles } = useLibraryStore.getState();
      
      const files = await pickAudioFiles({ multiple: true });
      
      expect(files).toHaveLength(2);
      expect(files[0]).toHaveProperty('id');
      expect(files[0]).toHaveProperty('uri');
      expect(files[0]).toHaveProperty('filename');
      expect(files[0]).toHaveProperty('title');
      expect(files[0]).toHaveProperty('format');
    });
  });

  describe('isValidAudioFile', () => {
    it('应该正确验证支持的音频格式', () => {
      const { isValidAudioFile } = useLibraryStore.getState();
      
      expect(isValidAudioFile('song.mp3')).toBe(true);
      expect(isValidAudioFile('song.m4a')).toBe(true);
      expect(isValidAudioFile('song.flac')).toBe(true);
      expect(isValidAudioFile('song.wav')).toBe(true);
    });

    it('应该拒绝不支持的格式', () => {
      const { isValidAudioFile } = useLibraryStore.getState();
      
      expect(isValidAudioFile('song.txt')).toBe(false);
      expect(isValidAudioFile('song.pdf')).toBe(false);
      expect(isValidAudioFile('song.jpg')).toBe(false);
    });
  });

  describe('clearPlaylist', () => {
    it('应该清空播放列表中的所有歌曲', async () => {
      const { createPlaylist, addToPlaylist, clearPlaylist } = useLibraryStore.getState();
      
      await createPlaylist('Test Playlist');
      const playlistId = useLibraryStore.getState().playlists[0].id;
      
      await addToPlaylist(playlistId, { id: '1', title: 'Song 1', uri: 'file:///test.mp3' });
      await clearPlaylist(playlistId);
      
      const playlist = useLibraryStore.getState().playlists[0];
      expect(playlist.audioFiles.length).toBe(0);
    });
  });

  describe('searchInPlaylist', () => {
    it('应该在播放列表中搜索歌曲', async () => {
      const { createPlaylist, addToPlaylist } = useLibraryStore.getState();
      
      await createPlaylist('Test Playlist');
      const playlistId = useLibraryStore.getState().playlists[0].id;
      
      await addToPlaylist(playlistId, { id: '1', title: 'Hello World', artist: 'Artist 1', uri: 'file:///test1.mp3' });
      await addToPlaylist(playlistId, { id: '2', title: 'Test Song', artist: 'Artist 2', uri: 'file:///test2.mp3' });
      
      const results = useLibraryStore.getState().searchInPlaylist(playlistId, 'hello');
      
      expect(results.length).toBe(1);
      expect(results[0].title).toBe('Hello World');
    });
  });
});