import { create } from 'zustand';
import { PLAYBACK_SPEED, LOOP_MODES } from '../constants/config';
import { audioService } from '../services/audioService';
import { storageService } from '../services/storageService';

export const usePlayerStore = create((set, get) => ({
  // 播放状态
  currentTrack: null,
  queue: [],
  currentIndex: 0,
  isPlaying: false,
  isLoading: false,
  
  // 播放参数
  playbackSpeed: PLAYBACK_SPEED.DEFAULT,
  volume: 1.0,
  progress: 0,
  duration: 0,
  
  // 播放模式
  loopMode: LOOP_MODES.OFF,
  shuffleMode: false,
  
  // 迷你播放器显示
  showMiniPlayer: false,

  // 初始化
  init: async () => {
    // 设置音频状态更新回调
    audioService.setStatusUpdateCallback((status) => {
      if (status.isLoaded) {
        set({
          isPlaying: status.isPlaying,
          progress: status.positionMillis / 1000,
          duration: status.durationMillis / 1000,
        });
      }
    });
    
    // 设置歌曲切换回调（用于播放完成自动切歌时更新 store 状态）
    audioService.setTrackChangeCallback((track, index) => {
      console.log('Track changed callback:', track?.title || track?.filename, 'index:', index);
      set({
        currentTrack: track,
        currentIndex: index,
      });
      storageService.saveLastPlayed(track);
    });
    
    // 加载上次播放的歌曲
    const lastPlayed = await storageService.getLastPlayed();
    if (lastPlayed) {
      set({ currentTrack: lastPlayed });
    }
  },

  // 加载并播放歌曲
  loadTrack: async (track, queue = null, index = 0) => {
    set({ isLoading: true });
    
    try {
      if (queue) {
        audioService.setQueue(queue, index);
        set({ queue, currentIndex: index });
      }
      
      const success = await audioService.loadTrack(track);
      if (success) {
        set({ 
          currentTrack: track,
          showMiniPlayer: true,
          isLoading: false 
        });
        await storageService.saveLastPlayed(track);
        await get().play();
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Error loading track:', error);
      set({ isLoading: false });
    }
  },

  // 播放/暂停切换
  togglePlay: async () => {
    const { isPlaying } = get();
    if (isPlaying) {
      await audioService.pause();
    } else {
      await audioService.play();
    }
  },

  // 播放
  play: async () => {
    await audioService.play();
    set({ isPlaying: true });
  },

  // 暂停
  pause: async () => {
    await audioService.pause();
    set({ isPlaying: false });
  },

  // 停止
  stop: async () => {
    await audioService.stop();
    set({ isPlaying: false, progress: 0 });
  },

  // 跳转进度
  seekTo: async (seconds) => {
    await audioService.seekTo(seconds * 1000);
    set({ progress: seconds });
  },

  // 设置播放速度（核心功能：0.05精度）
  setPlaybackSpeed: async (speed) => {
    const success = await audioService.setPlaybackSpeed(speed);
    if (success) {
      set({ playbackSpeed: audioService.playbackSpeed });
    }
  },

  // 调整播放速度
  adjustPlaybackSpeed: async (delta) => {
    const success = await audioService.adjustPlaybackSpeed(delta);
    if (success) {
      set({ playbackSpeed: audioService.playbackSpeed });
    }
  },

  // 设置音量
  setVolume: async (volume) => {
    await audioService.setVolume(volume);
    set({ volume });
  },

  // 快退
  seekBackward: async () => {
    await audioService.seekBackward();
  },

  // 快进
  seekForward: async () => {
    await audioService.seekForward();
  },

  // 上一首
  playPrevious: async () => {
    const { currentIndex, queue } = get();
    if (queue.length === 0) return;
    
    set({ isLoading: true });
    await audioService.playPrevious();
    const newIndex = audioService.currentIndex;
    const track = queue[newIndex];
    set({ 
      currentTrack: track,
      currentIndex: newIndex,
      isLoading: false 
    });
    await storageService.saveLastPlayed(track);
  },

  // 下一首
  playNext: async () => {
    const { currentIndex, queue } = get();
    if (queue.length === 0) return;
    
    set({ isLoading: true });
    await audioService.playNext();
    const newIndex = audioService.currentIndex;
    const track = queue[newIndex];
    set({ 
      currentTrack: track,
      currentIndex: newIndex,
      isLoading: false 
    });
    await storageService.saveLastPlayed(track);
  },

  // 设置循环模式
  setLoopMode: (mode) => {
    audioService.setLoopMode(mode);
    set({ loopMode: mode });
  },

  // 切换循环模式
  toggleLoopMode: () => {
    const { loopMode } = get();
    const modes = [LOOP_MODES.OFF, LOOP_MODES.ALL, LOOP_MODES.ONE];
    const currentIndex = modes.indexOf(loopMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    get().setLoopMode(nextMode);
  },

  // 设置随机播放
  setShuffleMode: (enabled) => {
    audioService.setShuffleMode(enabled);
    set({ shuffleMode: enabled });
  },

  // 切换随机播放
  toggleShuffleMode: () => {
    const { shuffleMode } = get();
    get().setShuffleMode(!shuffleMode);
  },

  // 设置队列
  setQueue: (queue, startIndex = 0) => {
    audioService.setQueue(queue, startIndex);
    set({ queue, currentIndex: startIndex });
  },

  // 隐藏迷你播放器
  hideMiniPlayer: () => {
    set({ showMiniPlayer: false });
  },

  // 清理
  cleanup: async () => {
    await audioService.cleanup();
    set({
      currentTrack: null,
      queue: [],
      currentIndex: 0,
      isPlaying: false,
      progress: 0,
      duration: 0,
      showMiniPlayer: false,
    });
  },
}));
