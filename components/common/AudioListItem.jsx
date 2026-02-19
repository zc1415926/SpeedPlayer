import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, IconButton, Surface } from 'react-native-paper';
import { formatDuration } from '../../utils/timeFormat';

export default function AudioListItem({ 
  audioFile, 
  onPress, 
  onOptionsPress,
  isPlaying = false,
  showOptions = true,
}) {
  return (
    <Surface style={[styles.container, isPlaying && styles.playingContainer]} elevation={1}>
      <TouchableOpacity onPress={onPress} style={styles.content}>
        <View style={styles.iconContainer}>
          <IconButton
            icon={isPlaying ? "volume-high" : "music-note"}
            size={24}
            iconColor={isPlaying ? "#6366F1" : "#6B7280"}
          />
        </View>
        
        <View style={styles.info}>
          <Text 
            style={[styles.title, isPlaying && styles.playingTitle]} 
            numberOfLines={1}
          >
            {audioFile.title || audioFile.filename}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {audioFile.artist} • {formatDuration(audioFile.duration)}
          </Text>
        </View>
        
        {showOptions && (
          <IconButton
            icon="dots-vertical"
            size={20}
            onPress={onOptionsPress}
            iconColor="#6B7280"
          />
        )}
      </TouchableOpacity>
    </Surface>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 8,
    marginVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  playingContainer: {
    backgroundColor: '#E0E7FF',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 8,
  },
  iconContainer: {
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1F2937',
  },
  playingTitle: {
    color: '#6366F1',
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
});
