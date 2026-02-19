import AsyncStorage from '@react-native-async-storage/async-storage';
import { storageService } from '../../services/storageService';
import { STORAGE_KEYS } from '../../constants/config';

describe('storageService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getPlaylists', () => {
    it('应该获取播放列表', async () => {
      const mockPlaylists = [
        { id: '1', name: 'Playlist 1' },
        { id: '2', name: 'Playlist 2' },
      ];
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockPlaylists));

      const result = await storageService.getPlaylists();

      expect(AsyncStorage.getItem).toHaveBeenCalledWith(STORAGE_KEYS.PLAYLISTS);
      expect(result).toEqual(mockPlaylists);
    });

    it('应该在没有数据时返回空数组', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      const result = await storageService.getPlaylists();

      expect(result).toEqual([]);
    });

    it('应该处理错误并返回空数组', async () => {
      AsyncStorage.getItem.mockRejectedValue(new Error('Storage error'));

      const result = await storageService.getPlaylists();

      expect(result).toEqual([]);
    });
  });

  describe('savePlaylists', () => {
    it('应该保存播放列表', async () => {
      const playlists = [{ id: '1', name: 'Playlist 1' }];

      await storageService.savePlaylists(playlists);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.PLAYLISTS,
        JSON.stringify(playlists)
      );
    });
  });

  describe('getSettings', () => {
    it('应该获取设置', async () => {
      const mockSettings = { theme: 'dark', speed: 1.5 };
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockSettings));

      const result = await storageService.getSettings();

      expect(AsyncStorage.getItem).toHaveBeenCalledWith(STORAGE_KEYS.SETTINGS);
      expect(result).toEqual(mockSettings);
    });

    it('应该在没有设置时返回空对象', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      const result = await storageService.getSettings();

      expect(result).toEqual({});
    });
  });

  describe('saveSettings', () => {
    it('应该保存设置', async () => {
      const settings = { theme: 'dark' };

      await storageService.saveSettings(settings);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.SETTINGS,
        JSON.stringify(settings)
      );
    });
  });

  describe('getLastPlayed', () => {
    it('应该获取上次播放的歌曲', async () => {
      const mockTrack = { id: '1', title: 'Last Song' };
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockTrack));

      const result = await storageService.getLastPlayed();

      expect(AsyncStorage.getItem).toHaveBeenCalledWith(STORAGE_KEYS.LAST_PLAYED);
      expect(result).toEqual(mockTrack);
    });

    it('应该在没有数据时返回 null', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      const result = await storageService.getLastPlayed();

      expect(result).toBeNull();
    });
  });

  describe('saveLastPlayed', () => {
    it('应该保存上次播放的歌曲', async () => {
      const track = { id: '1', title: 'Current Song' };

      await storageService.saveLastPlayed(track);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.LAST_PLAYED,
        JSON.stringify(track)
      );
    });
  });

  describe('getScanFolders', () => {
    it('应该获取扫描文件夹列表', async () => {
      const mockFolders = ['/Music', '/Downloads'];
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockFolders));

      const result = await storageService.getScanFolders();

      expect(AsyncStorage.getItem).toHaveBeenCalledWith(STORAGE_KEYS.SCAN_FOLDERS);
      expect(result).toEqual(mockFolders);
    });

    it('应该在没有数据时返回空数组', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      const result = await storageService.getScanFolders();

      expect(result).toEqual([]);
    });
  });

  describe('saveScanFolders', () => {
    it('应该保存扫描文件夹列表', async () => {
      const folders = ['/Music', '/Downloads'];

      await storageService.saveScanFolders(folders);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        STORAGE_KEYS.SCAN_FOLDERS,
        JSON.stringify(folders)
      );
    });
  });
});
