// Global variables
global.__DEV__ = true;
global.__BUNDLE_START_TIME__ = Date.now();

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Mock react-native-worklets
jest.mock('react-native-worklets', () => ({
  Worklets: {
    createSharedValue: jest.fn(() => ({ value: 0 })),
    createRunInJsFn: jest.fn(),
    createRunOnUI: jest.fn(),
  },
}));

// Mock expo-av
jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn(() => Promise.resolve({ sound: mockSound })),
    },
    setAudioModeAsync: jest.fn(),
    PitchCorrectionQuality: {
      High: 'high',
      Medium: 'medium',
      Low: 'low',
    },
  },
}));

// Mock expo-media-library
jest.mock('expo-media-library', () => ({
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  getAssetsAsync: jest.fn(() => Promise.resolve({
    assets: [
      {
        id: '1',
        uri: 'file:///test/song1.mp3',
        filename: 'song1.mp3',
        duration: 180,
        creationTime: Date.now(),
        modificationTime: Date.now(),
      },
    ],
  })),
  MediaType: {
    audio: 'audio',
  },
}));

// Mock expo-file-system
jest.mock('expo-file-system', () => ({
  documentDirectory: 'file:///document/',
  cacheDirectory: 'file:///cache/',
  readDirectoryAsync: jest.fn(() => Promise.resolve(['file1.mp3', 'file2.mp3'])),
  getInfoAsync: jest.fn(() => Promise.resolve({ exists: true, isDirectory: false })),
  makeDirectoryAsync: jest.fn(),
  writeAsStringAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
}));

// Mock expo-router
jest.mock('expo-router', () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
  })),
  useLocalSearchParams: jest.fn(() => ({})),
  Stack: {
    Screen: jest.fn(() => null),
  },
  Tabs: {
    Screen: jest.fn(() => null),
  },
}));

// Mock @react-native-async-storage/async-storage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
  getAllKeys: jest.fn(() => Promise.resolve([])),
}));

// Mock react-native-paper
jest.mock('react-native-paper', () => {
  const React = require('react');
  const { View, Text, TouchableOpacity } = require('react-native');
  
  return {
    Text: ({ children, style }) => React.createElement(Text, { style }, children),
    Button: ({ children, onPress, mode, style }) => 
      React.createElement(TouchableOpacity, { onPress, style }, 
        React.createElement(Text, null, children)
      ),
    IconButton: ({ icon, onPress, size, iconColor }) => 
      React.createElement(TouchableOpacity, { onPress },
        React.createElement(Text, null, icon)
      ),
    Surface: ({ children, style, elevation }) => 
      React.createElement(View, { style }, children),
    ActivityIndicator: ({ size, color }) => 
      React.createElement(View, null),
    FAB: ({ icon, onPress, label, style, color }) => 
      React.createElement(TouchableOpacity, { onPress, style },
        React.createElement(Text, null, label || icon)
      ),
    Searchbar: ({ placeholder, onChangeText, value, style }) => 
      React.createElement(View, null,
        React.createElement(Text, null, placeholder)
      ),
    SegmentedButtons: ({ value, onValueChange, buttons, style }) => 
      React.createElement(View, null),
    List: {
      Section: ({ children }) => React.createElement(View, null, children),
      Subheader: ({ children }) => React.createElement(Text, null, children),
      Item: ({ title, description, left, right, onPress, titleStyle }) => 
        React.createElement(TouchableOpacity, { onPress },
          React.createElement(View, null, React.createElement(Text, null, title))
        ),
    },
    Divider: () => React.createElement(View, null),
    Portal: ({ children }) => React.createElement(View, null, children),
    Dialog: {
      Title: ({ children }) => React.createElement(Text, null, children),
      Content: ({ children }) => React.createElement(View, null, children),
      Actions: ({ children }) => React.createElement(View, null, children),
    },
    TextInput: ({ label, value, onChangeText, mode, autoFocus }) => 
      React.createElement(View, null,
        React.createElement(Text, null, label)
      ),
    TouchableRipple: ({ children, onPress, style }) => 
      React.createElement(TouchableOpacity, { onPress, style }, children),
    ProgressBar: ({ progress, color, style }) => 
      React.createElement(View, null),
  };
});

// Mock react-native
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  
  RN.Slider = ({ value, minimumValue, maximumValue, onValueChange }) => null;
  
  return RN;
});

// Mock sound object
const mockSound = {
  playAsync: jest.fn(() => Promise.resolve()),
  pauseAsync: jest.fn(() => Promise.resolve()),
  stopAsync: jest.fn(() => Promise.resolve()),
  unloadAsync: jest.fn(() => Promise.resolve()),
  setPositionAsync: jest.fn(() => Promise.resolve()),
  setRateAsync: jest.fn(() => Promise.resolve()),
  setVolumeAsync: jest.fn(() => Promise.resolve()),
  getStatusAsync: jest.fn(() => Promise.resolve({
    isLoaded: true,
    isPlaying: false,
    positionMillis: 0,
    durationMillis: 180000,
  })),
};

// Global test utilities
global.mockSound = mockSound;
