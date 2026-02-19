import React from 'react';
import { View, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { Text } from 'react-native-paper';
import { usePlayerStore } from '../../store/playerStore';
import { formatDuration } from '../../utils/timeFormat';

export default function PlayerProgressBar() {
  const { progress, duration, seekTo, isPlaying } = usePlayerStore();

  const handleSeek = (value) => {
    seekTo(value * duration);
  };

  const progressPercent = duration > 0 ? progress / duration : 0;

  return (
    <View style={styles.container}>
      {/* 时间显示 */}
      <View style={styles.timeContainer}>
        <Text style={styles.timeText}>{formatDuration(progress)}</Text>
        <Text style={styles.timeText}>{formatDuration(duration)}</Text>
      </View>
      
      {/* 进度滑块 */}
      <Slider
        style={styles.slider}
        value={progressPercent}
        minimumValue={0}
        maximumValue={1}
        minimumTrackTintColor="#6366F1"
        maximumTrackTintColor="#E5E7EB"
        thumbTintColor="#6366F1"
        onSlidingComplete={handleSeek}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#6B7280',
    fontVariant: ['tabular-nums'],
  },
  slider: {
    height: 40,
  },
});
