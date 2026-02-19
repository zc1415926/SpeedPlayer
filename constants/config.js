export const AUDIO_FORMATS = ['.mp3', '.m4a', '.flac', '.wav', '.aac', '.ogg', '.wma', '.opus'];

export const PLAYBACK_SPEED = {
  MIN: 0.25,
  MAX: 3.0,
  STEP: 0.05,
  DEFAULT: 1.0,
};

export const SEEK_INTERVAL = 10000; // 快进/快退间隔（毫秒）

export const STORAGE_KEYS = {
  PLAYLISTS: 'speedplayer_playlists',
  SETTINGS: 'speedplayer_settings',
  LAST_PLAYED: 'speedplayer_last_played',
  SCAN_FOLDERS: 'speedplayer_scan_folders',
};

export const LOOP_MODES = {
  OFF: 'off',
  ONE: 'one',
  ALL: 'all',
};
