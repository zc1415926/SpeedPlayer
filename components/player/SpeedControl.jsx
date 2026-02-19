import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, IconButton, Button } from 'react-native-paper';
import Slider from '@react-native-community/slider';
import { usePlayerStore } from '../../store/playerStore';
import { PLAYBACK_SPEED } from '../../constants/config';

export default function SpeedControl() {
  const { playbackSpeed, setPlaybackSpeed, adjustPlaybackSpeed } = usePlayerStore();

  const handleSliderChange = (value) => {
    setPlaybackSpeed(value);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>播放速度</Text>
      
      {/* 速度滑块 */}
      <View style={styles.sliderContainer}>
        <Text style={styles.minLabel}>{PLAYBACK_SPEED.MIN}x</Text>
        <Slider
          style={styles.slider}
          value={playbackSpeed}
          minimumValue={PLAYBACK_SPEED.MIN}
          maximumValue={PLAYBACK_SPEED.MAX}
          step={PLAYBACK_SPEED.STEP}
          minimumTrackTintColor="#6366F1"
          maximumTrackTintColor="#E5E7EB"
          thumbTintColor="#6366F1"
          onValueChange={handleSliderChange}
        />
        <Text style={styles.maxLabel}>{PLAYBACK_SPEED.MAX}x</Text>
      </View>
      
      {/* 速度显示和微调按钮 */}
      <View style={styles.controlRow}>
        <Button
          mode="outlined"
          onPress={() => adjustPlaybackSpeed(-PLAYBACK_SPEED.STEP)}
          style={styles.adjustButton}
          labelStyle={styles.adjustButtonLabel}
          compact
        >
          -0.05
        </Button>
        
        <View style={styles.speedDisplay}>
          <Text style={styles.speedValue}>{playbackSpeed.toFixed(2)}</Text>
          <Text style={styles.speedUnit}>x</Text>
        </View>
        
        <Button
          mode="outlined"
          onPress={() => adjustPlaybackSpeed(PLAYBACK_SPEED.STEP)}
          style={styles.adjustButton}
          labelStyle={styles.adjustButtonLabel}
          compact
        >
          +0.05
        </Button>
      </View>
      
      {/* 预设速度按钮 */}
      <View style={styles.presetContainer}>
        {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((speed) => (
          <Button
            key={speed}
            mode={playbackSpeed === speed ? 'contained' : 'text'}
            onPress={() => setPlaybackSpeed(speed)}
            style={[
              styles.presetButton,
              playbackSpeed === speed && styles.activePresetButton
            ]}
            labelStyle={[
              styles.presetLabel,
              playbackSpeed === speed && styles.activePresetLabel
            ]}
            compact
          >
            {speed}x
          </Button>
        ))}
      </View>
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    marginHorizontal: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    textAlign: 'center',
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  minLabel: {
    fontSize: 12,
    color: '#6B7280',
    minWidth: 28,
  },
  maxLabel: {
    fontSize: 12,
    color: '#6B7280',
    minWidth: 32,
    textAlign: 'right',
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  adjustButton: {
    borderColor: '#6366F1',
    borderRadius: 8,
  },
  adjustButtonLabel: {
    color: '#6366F1',
    fontSize: 12,
    fontWeight: '600',
  },
  speedDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginHorizontal: 24,
    minWidth: 80,
    justifyContent: 'center',
  },
  speedValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#6366F1',
  },
  speedUnit: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6366F1',
    marginLeft: 2,
  },
  presetContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  presetButton: {
    borderRadius: 20,
    flex: 1,
    marginHorizontal: 2,
    paddingHorizontal: 0,
  },
  activePresetButton: {
    backgroundColor: '#6366F1',
  },
  presetLabel: {
    fontSize: 11,
    color: '#6B7280',
  },
  activePresetLabel: {
    color: '#FFFFFF',
  },
});
