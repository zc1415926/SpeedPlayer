import React from 'react';
import { View, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { IconButton } from 'react-native-paper';
import { usePlayerStore } from '../../store/playerStore';

export default function VolumeControl() {
  const { volume, setVolume } = usePlayerStore();

  const handleVolumeChange = (value) => {
    setVolume(value);
  };

  const getVolumeIcon = () => {
    if (volume === 0) return 'volume-off';
    if (volume < 0.3) return 'volume-low';
    if (volume < 0.7) return 'volume-medium';
    return 'volume-high';
  };

  return (
    <View style={styles.container}>
      <IconButton
        icon={getVolumeIcon()}
        size={20}
        iconColor="#6B7280"
        onPress={() => setVolume(volume === 0 ? 1 : 0)}
      />
      <Slider
        style={styles.slider}
        value={volume}
        minimumValue={0}
        maximumValue={1}
        minimumTrackTintColor="#6366F1"
        maximumTrackTintColor="#E5E7EB"
        thumbTintColor="#6366F1"
        onValueChange={handleVolumeChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  slider: {
    flex: 1,
    height: 40,
    marginLeft: 8,
  },
});
