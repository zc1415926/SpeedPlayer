import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, IconButton, ProgressBar, Surface } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { usePlayerStore } from '../../store/playerStore';
import { formatDuration } from '../../utils/timeFormat';

export default function MiniPlayer({ safeAreaBottom = 0 }) {
  const router = useRouter();
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    playbackSpeed,
    togglePlay,
    playNext,
  } = usePlayerStore();

  if (!currentTrack) return null;

  const progressPercent = duration > 0 ? (progress / duration) : 0;

  return (
    <Surface style={[styles.container, { bottom: 64 + safeAreaBottom }]} elevation={4}>
      <TouchableOpacity 
        onPress={() => router.push('/player')}
        activeOpacity={0.9}
      >
        {/* 进度条 */}
        <ProgressBar
          progress={progressPercent}
          color="#6366F1"
          style={styles.progressBar}
        />
        
        <View style={styles.content}>
          {/* 歌曲信息 */}
          <View style={styles.info}>
            <Text style={styles.title} numberOfLines={1}>
              {currentTrack.title || currentTrack.filename}
            </Text>
            <View style={styles.subtitleRow}>
              <Text style={styles.subtitle}>
                {formatDuration(progress)} / {formatDuration(duration)}
              </Text>
              {playbackSpeed !== 1.0 && (
                <View style={styles.speedBadge}>
                  <Text style={styles.speedText}>{playbackSpeed.toFixed(2)}x</Text>
                </View>
              )}
            </View>
          </View>
          
          {/* 控制按钮 */}
          <View style={styles.controls}>
            <IconButton
              icon={isPlaying ? 'pause' : 'play'}
              size={28}
              iconColor="#6366F1"
              onPress={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
            />
            <IconButton
              icon="skip-next"
              size={24}
              iconColor="#6366F1"
              onPress={(e) => {
                e.stopPropagation();
                playNext();
              }}
            />
          </View>
        </View>
      </TouchableOpacity>
    </Surface>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  progressBar: {
    height: 2,
    backgroundColor: '#E5E7EB',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  info: {
    flex: 1,
    paddingHorizontal: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  subtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  speedBadge: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  speedText: {
    fontSize: 10,
    color: '#6366F1',
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
