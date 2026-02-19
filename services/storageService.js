import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants/config';

export const storageService = {
  async getPlaylists() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PLAYLISTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting playlists:', error);
      return [];
    }
  },

  async savePlaylists(playlists) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PLAYLISTS, JSON.stringify(playlists));
    } catch (error) {
      console.error('Error saving playlists:', error);
    }
  },

  async getSettings() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error('Error getting settings:', error);
      return {};
    }
  },

  async saveSettings(settings) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  },

  async getLastPlayed() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.LAST_PLAYED);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting last played:', error);
      return null;
    }
  },

  async saveLastPlayed(track) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_PLAYED, JSON.stringify(track));
    } catch (error) {
      console.error('Error saving last played:', error);
    }
  },

  async getScanFolders() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SCAN_FOLDERS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting scan folders:', error);
      return [];
    }
  },

  async saveScanFolders(folders) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SCAN_FOLDERS, JSON.stringify(folders));
    } catch (error) {
      console.error('Error saving scan folders:', error);
    }
  },
};
