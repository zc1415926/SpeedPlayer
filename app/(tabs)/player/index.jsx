import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, IconButton, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayerStore } from '../../../store/playerStore';
import PlayerProgressBar from '../../../components/player/ProgressBar';
import SpeedControl from '../../../components/player/SpeedControl';
import { formatDuration } from '../../../utils/timeFormat';
import { LOOP_MODES } from '../../../constants/config';

export default function PlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    currentTrack,
    isPlaying,
    isLoading,
    queue,
    currentIndex,
    playbackSpeed,
    loopMode,
    shuffleMode,
    togglePlay,
    playPrevious,
    playNext,
    seekBackward,
    seekForward,
    toggleLoopMode,
    toggleShuffleMode,
  } = usePlayerStore();

  if (!currentTrack) {
    return (
      <View style={styles.centerContainer}>
        <Text>没有选择歌曲</Text>
        <IconButton icon="arrow-left" onPress={() => router.back()} />
      </View>
    );
  }

  const getLoopIcon = () => {
    switch (loopMode) {
      case LOOP_MODES.ONE:
        return 'repeat-once';
      case LOOP_MODES.ALL:
        return 'repeat';
      default:
        return 'repeat-off';
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
      >
        {/* 歌曲信息 */}
        <View style={styles.trackInfo}>
          <Text style={styles.title} numberOfLines={2}>
            {currentTrack.title || currentTrack.filename}
          </Text>
        </View>

        {/* 进度条 */}
        <PlayerProgressBar />

        {/* 主要控制按钮 */}
        <View style={styles.mainControls}>
          <IconButton
            icon="skip-previous"
            size={36}
            iconColor="#1F2937"
            onPress={playPrevious}
          />
          <IconButton
            icon="rewind-10"
            size={28}
            iconColor="#6B7280"
            onPress={seekBackward}
          />
          
          {isLoading ? (
            <ActivityIndicator size="large" color="#6366F1" style={styles.playButton} />
          ) : (
            <IconButton
              icon={isPlaying ? 'pause-circle' : 'play-circle'}
              size={72}
              iconColor="#6366F1"
              onPress={togglePlay}
              style={styles.playButton}
            />
          )}
          
          <IconButton
            icon="fast-forward-10"
            size={28}
            iconColor="#6B7280"
            onPress={seekForward}
          />
          <IconButton
            icon="skip-next"
            size={36}
            iconColor="#1F2937"
            onPress={playNext}
          />
        </View>

        {/* 播放模式控制 */}
        <View style={styles.modeControls}>
          <View style={styles.modeButtonContainer}>
            <IconButton
              icon={getLoopIcon()}
              size={24}
              iconColor={loopMode !== LOOP_MODES.OFF ? '#6366F1' : '#6B7280'}
              onPress={toggleLoopMode}
            />
            <Text style={[styles.modeLabel, loopMode !== LOOP_MODES.OFF && styles.modeLabelActive]}>
              {loopMode === LOOP_MODES.ONE ? '单曲循环' : loopMode === LOOP_MODES.ALL ? '列表循环' : '顺序播放'}
            </Text>
          </View>
          <Text style={styles.queueInfo}>
            {currentIndex + 1} / {queue.length}
          </Text>
          <View style={styles.modeButtonContainer}>
            <IconButton
              icon="shuffle"
              size={24}
              iconColor={shuffleMode ? '#6366F1' : '#6B7280'}
              onPress={toggleShuffleMode}
            />
            <Text style={[styles.modeLabel, shuffleMode && styles.modeLabelActive]}>
              {shuffleMode ? '随机播放' : '顺序播放'}
            </Text>
          </View>
        </View>

        {/* 变速控制 - 核心功能 */}
        <SpeedControl />
      </ScrollView>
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
  content: {
    flex: 1,
  },
  trackInfo: {
    alignItems: 'center',
    paddingHorizontal: 32,
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
  },
  mainControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  playButton: {
    marginHorizontal: 16,
  },
  modeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    marginBottom: 24,
  },
  modeButtonContainer: {
    alignItems: 'center',
    minWidth: 60,
  },
  modeLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: -4,
  },
  modeLabelActive: {
    color: '#6366F1',
    fontWeight: '500',
  },
  queueInfo: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
});
