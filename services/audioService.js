import { Audio } from 'expo-av';
import { PLAYBACK_SPEED, LOOP_MODES } from '../constants/config';
import { clamp } from '../utils/timeFormat';

class AudioService {
  constructor() {
    this.sound = null;
    this.statusUpdateCallback = null;
    this.trackChangeCallback = null; // 歌曲切换回调
    this.currentTrack = null;
    this.queue = [];
    this.currentIndex = 0;
    this.loopMode = LOOP_MODES.OFF;
    this.shuffleMode = false;
    this.playbackSpeed = PLAYBACK_SPEED.DEFAULT;
    this.isHandlingFinish = false; // 防止重复处理播放完成
  }

  async loadTrack(track, position = 0) {
    console.log('loadTrack called:', track?.title || track?.filename, 'URI:', track?.uri);
    
    try {
      // 卸载当前音频
      if (this.sound) {
        console.log('Unloading previous sound...');
        await this.sound.unloadAsync();
        this.sound = null;
        console.log('Previous sound unloaded');
      }

      this.currentTrack = track;
      
      console.log('Creating new sound with URI:', track?.uri);
      
      // 创建新的音频实例
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: track.uri },
        {
          shouldPlay: false,
          positionMillis: position,
          progressUpdateIntervalMillis: 1000,
        },
        this.onPlaybackStatusUpdate.bind(this)
      );

      this.sound = newSound;
      
      console.log('New sound created successfully');
      
      // 应用当前速度设置
      await this.setPlaybackSpeed(this.playbackSpeed);
      
      return true;
    } catch (error) {
      console.error('Error loading track:', error);
      return false;
    }
  }

  async play() {
    if (!this.sound) return false;
    try {
      await this.sound.playAsync();
      return true;
    } catch (error) {
      console.error('Error playing:', error);
      return false;
    }
  }

  async pause() {
    if (!this.sound) return false;
    try {
      await this.sound.pauseAsync();
      return true;
    } catch (error) {
      console.error('Error pausing:', error);
      return false;
    }
  }

  async stop() {
    if (!this.sound) return false;
    try {
      await this.sound.stopAsync();
      return true;
    } catch (error) {
      console.error('Error stopping:', error);
      return false;
    }
  }

  async seekTo(positionMillis) {
    if (!this.sound) return false;
    try {
      await this.sound.setPositionAsync(positionMillis);
      return true;
    } catch (error) {
      console.error('Error seeking:', error);
      return false;
    }
  }

  // 核心功能：设置播放速度（0.05精度）
  async setPlaybackSpeed(speed) {
    // 确保速度在有效范围内，并保留0.05精度
    const clampedSpeed = clamp(Math.round(speed / 0.05) * 0.05, PLAYBACK_SPEED.MIN, PLAYBACK_SPEED.MAX);
    this.playbackSpeed = clampedSpeed;
    
    if (!this.sound) return false;
    
    try {
      // 使用 expo-av 的 setRateAsync
      // 参数：速度值, 是否校正音调, 音质质量
      await this.sound.setRateAsync(
        clampedSpeed,
        true, // 校正音调，避免变声
        Audio.PitchCorrectionQuality.High
      );
      return true;
    } catch (error) {
      console.error('Error setting playback speed:', error);
      return false;
    }
  }

  // 调整速度（增加/减少0.05）
  async adjustPlaybackSpeed(delta) {
    const newSpeed = this.playbackSpeed + delta;
    return await this.setPlaybackSpeed(newSpeed);
  }

  async setVolume(volume) {
    if (!this.sound) return false;
    try {
      await this.sound.setVolumeAsync(clamp(volume, 0, 1));
      return true;
    } catch (error) {
      console.error('Error setting volume:', error);
      return false;
    }
  }

  // 快退（默认10秒）
  async seekBackward(milliseconds = 10000) {
    if (!this.sound) return false;
    try {
      const status = await this.sound.getStatusAsync();
      if (status.isLoaded) {
        const newPosition = Math.max(0, status.positionMillis - milliseconds);
        await this.sound.setPositionAsync(newPosition);
      }
      return true;
    } catch (error) {
      console.error('Error seeking backward:', error);
      return false;
    }
  }

  // 快进（默认10秒）
  async seekForward(milliseconds = 10000) {
    if (!this.sound) return false;
    try {
      const status = await this.sound.getStatusAsync();
      if (status.isLoaded) {
        const newPosition = Math.min(
          status.durationMillis || status.positionMillis,
          status.positionMillis + milliseconds
        );
        await this.sound.setPositionAsync(newPosition);
      }
      return true;
    } catch (error) {
      console.error('Error seeking forward:', error);
      return false;
    }
  }

  // 播放下一首
  async playNext() {
    console.log('playNext called, queue length:', this.queue.length, 'currentIndex:', this.currentIndex);
    
    if (this.queue.length === 0) {
      console.warn('Queue is empty');
      return false;
    }
    
    let nextIndex;
    if (this.shuffleMode) {
      // 随机播放：避免连续播放同一首歌
      if (this.queue.length === 1) {
        nextIndex = 0;
      } else {
        do {
          nextIndex = Math.floor(Math.random() * this.queue.length);
        } while (nextIndex === this.currentIndex);
      }
    } else {
      nextIndex = (this.currentIndex + 1) % this.queue.length;
    }
    
    console.log('Playing next track, index:', nextIndex, 'track:', this.queue[nextIndex]?.title || this.queue[nextIndex]?.filename);
    
    this.currentIndex = nextIndex;
    const nextTrack = this.queue[nextIndex];
    await this.loadTrack(nextTrack);
    
    // 通知 store 更新 currentTrack
    if (this.trackChangeCallback) {
      this.trackChangeCallback(nextTrack, nextIndex);
    }
    
    await this.play();
    return true;
  }

  // 播放上一首
  async playPrevious() {
    if (this.queue.length === 0) return false;
    
    const prevIndex = this.currentIndex === 0 
      ? this.queue.length - 1 
      : this.currentIndex - 1;
    
    this.currentIndex = prevIndex;
    const prevTrack = this.queue[prevIndex];
    await this.loadTrack(prevTrack);
    
    // 通知 store 更新 currentTrack
    if (this.trackChangeCallback) {
      this.trackChangeCallback(prevTrack, prevIndex);
    }
    
    await this.play();
    return true;
  }

  // 设置播放队列
  setQueue(tracks, startIndex = 0) {
    console.log('setQueue called, tracks count:', tracks?.length, 'startIndex:', startIndex);
    if (tracks && tracks.length > 0) {
      console.log('First track:', tracks[0]?.title || tracks[0]?.filename);
      if (tracks.length > 1) {
        console.log('Second track:', tracks[1]?.title || tracks[1]?.filename);
      }
    }
    this.queue = tracks;
    this.currentIndex = startIndex;
  }

  // 设置循环模式
  setLoopMode(mode) {
    this.loopMode = mode;
  }

  // 设置随机播放
  setShuffleMode(enabled) {
    this.shuffleMode = enabled;
  }

  // 播放状态更新回调
  onPlaybackStatusUpdate(status) {
    if (this.statusUpdateCallback) {
      this.statusUpdateCallback(status);
    }
    
    // 处理播放完成（注意：不等待异步结果，避免阻塞回调）
    if (status.didJustFinish && !status.isLooping) {
      console.log('Playback finished, didJustFinish:', status.didJustFinish, 'isLooping:', status.isLooping);
      this.handlePlaybackFinished();
    }
  }

  // 处理播放完成
  async handlePlaybackFinished() {
    // 防止重复处理
    if (this.isHandlingFinish) {
      console.log('handlePlaybackFinished: already handling, skip');
      return;
    }
    this.isHandlingFinish = true;

    console.log('handlePlaybackFinished called, loopMode:', this.loopMode, 'queue length:', this.queue.length);

    try {
      switch (this.loopMode) {
        case LOOP_MODES.ONE:
          console.log('Single loop mode: replaying current track');
          // 单曲循环：重新播放当前歌曲
          if (this.sound) {
            await this.sound.setPositionAsync(0);
            await this.sound.playAsync();
          }
          break;
        case LOOP_MODES.ALL:
          console.log('All loop mode: playing next track');
          // 列表循环：播放下一首（自动循环）
          await this.playNext();
          break;
        case LOOP_MODES.OFF:
        default:
          console.log('No loop mode: playing next if not last');
          // 顺序播放：如果不是最后一首则播放下一首
          if (this.currentIndex < this.queue.length - 1) {
            await this.playNext();
          }
          break;
      }
    } finally {
      // 延迟重置锁，确保新音频实例创建完成
      setTimeout(() => {
        this.isHandlingFinish = false;
      }, 500);
    }
  }

  // 设置状态更新回调
  setStatusUpdateCallback(callback) {
    this.statusUpdateCallback = callback;
  }

  // 设置歌曲切换回调（用于通知 store 更新 currentTrack）
  setTrackChangeCallback(callback) {
    this.trackChangeCallback = callback;
  }

  // 获取当前播放状态
  async getStatus() {
    if (!this.sound) return null;
    try {
      return await this.sound.getStatusAsync();
    } catch (error) {
      console.error('Error getting status:', error);
      return null;
    }
  }

  // 清理资源
  async cleanup() {
    if (this.sound) {
      await this.sound.unloadAsync();
      this.sound = null;
    }
    this.currentTrack = null;
    this.queue = [];
    this.currentIndex = 0;
  }
}

// 导出单例
export const audioService = new AudioService();
