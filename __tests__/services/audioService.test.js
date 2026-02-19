import { Audio } from 'expo-av';
import { audioService } from '../../services/audioService';
import { PLAYBACK_SPEED, LOOP_MODES } from '../../constants/config';

// Mock expo-av
jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn(),
    },
    PitchCorrectionQuality: {
      High: 'high',
      Medium: 'medium',
      Low: 'low',
    },
  },
}));

describe('audioService', () => {
  let mockSound;

  beforeEach(() => {
    // 创建 mock sound 对象
    mockSound = {
      playAsync: jest.fn(() => Promise.resolve()),
      pauseAsync: jest.fn(() => Promise.resolve()),
      stopAsync: jest.fn(() => Promise.resolve()),
      unloadAsync: jest.fn(() => Promise.resolve()),
      setPositionAsync: jest.fn(() => Promise.resolve()),
      setRateAsync: jest.fn(() => Promise.resolve()),
      setVolumeAsync: jest.fn(() => Promise.resolve()),
      getStatusAsync: jest.fn(() => Promise.resolve({
        isLoaded: true,
        isPlaying: false,
        positionMillis: 0,
        durationMillis: 180000,
      })),
    };

    Audio.Sound.createAsync.mockResolvedValue({ sound: mockSound });

    // 重置 audioService 状态
    audioService.sound = null;
    audioService.currentTrack = null;
    audioService.queue = [];
    audioService.currentIndex = 0;
    audioService.loopMode = LOOP_MODES.OFF;
    audioService.shuffleMode = false;
    audioService.playbackSpeed = PLAYBACK_SPEED.DEFAULT;
  });

  describe('loadTrack', () => {
    it('应该加载音频文件', async () => {
      const track = {
        id: '1',
        uri: 'file:///test/song.mp3',
        title: 'Test Song',
      };

      const result = await audioService.loadTrack(track);

      expect(result).toBe(true);
      expect(audioService.currentTrack).toEqual(track);
      expect(Audio.Sound.createAsync).toHaveBeenCalled();
    });

    it('应该在加载新文件前卸载旧文件', async () => {
      audioService.sound = mockSound;
      
      const track = {
        id: '2',
        uri: 'file:///test/song2.mp3',
        title: 'Test Song 2',
      };

      await audioService.loadTrack(track);

      expect(mockSound.unloadAsync).toHaveBeenCalled();
    });
  });

  describe('play/pause/stop', () => {
    beforeEach(async () => {
      const track = { id: '1', uri: 'file:///test/song.mp3' };
      await audioService.loadTrack(track);
    });

    it('应该播放音频', async () => {
      await audioService.play();
      expect(mockSound.playAsync).toHaveBeenCalled();
    });

    it('应该暂停音频', async () => {
      await audioService.pause();
      expect(mockSound.pauseAsync).toHaveBeenCalled();
    });

    it('应该停止音频', async () => {
      await audioService.stop();
      expect(mockSound.stopAsync).toHaveBeenCalled();
    });
  });

  describe('seekTo', () => {
    beforeEach(async () => {
      const track = { id: '1', uri: 'file:///test/song.mp3' };
      await audioService.loadTrack(track);
    });

    it('应该跳转到指定位置', async () => {
      await audioService.seekTo(60000); // 60秒
      expect(mockSound.setPositionAsync).toHaveBeenCalledWith(60000);
    });
  });

  describe('setPlaybackSpeed', () => {
    it('应该设置播放速度', async () => {
      const track = { id: '1', uri: 'file:///test/song.mp3' };
      await audioService.loadTrack(track);
      
      await audioService.setPlaybackSpeed(1.5);

      expect(mockSound.setRateAsync).toHaveBeenCalledWith(
        1.5,
        true,
        'high'
      );
      expect(audioService.playbackSpeed).toBe(1.5);
    });

    it('应该将速度限制在有效范围内', async () => {
      const track = { id: '1', uri: 'file:///test/song.mp3' };
      await audioService.loadTrack(track);
      
      // 测试低于最小值
      await audioService.setPlaybackSpeed(0.1);
      expect(audioService.playbackSpeed).toBe(PLAYBACK_SPEED.MIN);

      // 测试高于最大值
      await audioService.setPlaybackSpeed(5.0);
      expect(audioService.playbackSpeed).toBe(PLAYBACK_SPEED.MAX);
    });

    it('应该支持 0.05 精度调节', async () => {
      const track = { id: '1', uri: 'file:///test/song.mp3' };
      await audioService.loadTrack(track);
      
      await audioService.setPlaybackSpeed(1.23);
      // 应该四舍五入到最近的 0.05
      expect(audioService.playbackSpeed).toBe(1.25);
    });
  });

  describe('adjustPlaybackSpeed', () => {
    beforeEach(async () => {
      const track = { id: '1', uri: 'file:///test/song.mp3' };
      await audioService.loadTrack(track);
      audioService.playbackSpeed = 1.0;
    });

    it('应该增加播放速度', async () => {
      await audioService.adjustPlaybackSpeed(0.05);
      expect(audioService.playbackSpeed).toBe(1.05);
    });

    it('应该减少播放速度', async () => {
      await audioService.adjustPlaybackSpeed(-0.05);
      expect(audioService.playbackSpeed).toBeCloseTo(0.95, 2);
    });
  });

  describe('setVolume', () => {
    beforeEach(async () => {
      const track = { id: '1', uri: 'file:///test/song.mp3' };
      await audioService.loadTrack(track);
    });

    it('应该设置音量', async () => {
      await audioService.setVolume(0.5);
      expect(mockSound.setVolumeAsync).toHaveBeenCalledWith(0.5);
    });

    it('应该限制音量在 0-1 范围内', async () => {
      await audioService.setVolume(1.5);
      expect(mockSound.setVolumeAsync).toHaveBeenCalledWith(1);
      
      await audioService.setVolume(-0.5);
      expect(mockSound.setVolumeAsync).toHaveBeenCalledWith(0);
    });
  });

  describe('seekBackward/seekForward', () => {
    beforeEach(async () => {
      const track = { id: '1', uri: 'file:///test/song.mp3' };
      await audioService.loadTrack(track);
      mockSound.getStatusAsync.mockResolvedValue({
        isLoaded: true,
        positionMillis: 60000, // 60秒
        durationMillis: 180000,
      });
    });

    it('应该快退 10 秒', async () => {
      await audioService.seekBackward();
      expect(mockSound.setPositionAsync).toHaveBeenCalledWith(50000);
    });

    it('应该快进 10 秒', async () => {
      await audioService.seekForward();
      expect(mockSound.setPositionAsync).toHaveBeenCalledWith(70000);
    });
  });

  describe('setQueue', () => {
    it('应该设置播放队列', () => {
      const tracks = [
        { id: '1', title: 'Song 1' },
        { id: '2', title: 'Song 2' },
      ];

      audioService.setQueue(tracks, 1);

      expect(audioService.queue).toEqual(tracks);
      expect(audioService.currentIndex).toBe(1);
    });
  });

  describe('setLoopMode', () => {
    it('应该设置循环模式', () => {
      audioService.setLoopMode(LOOP_MODES.ONE);
      expect(audioService.loopMode).toBe(LOOP_MODES.ONE);

      audioService.setLoopMode(LOOP_MODES.ALL);
      expect(audioService.loopMode).toBe(LOOP_MODES.ALL);
    });
  });

  describe('setShuffleMode', () => {
    it('应该设置随机模式', () => {
      audioService.setShuffleMode(true);
      expect(audioService.shuffleMode).toBe(true);

      audioService.setShuffleMode(false);
      expect(audioService.shuffleMode).toBe(false);
    });
  });

  describe('cleanup', () => {
    it('应该清理所有资源', async () => {
      const track = { id: '1', uri: 'file:///test/song.mp3' };
      await audioService.loadTrack(track);
      audioService.queue = [{ id: '1' }];

      await audioService.cleanup();

      expect(mockSound.unloadAsync).toHaveBeenCalled();
      expect(audioService.sound).toBeNull();
      expect(audioService.currentTrack).toBeNull();
      expect(audioService.queue).toEqual([]);
    });
  });
});
