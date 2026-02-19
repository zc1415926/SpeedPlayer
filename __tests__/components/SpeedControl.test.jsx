import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import SpeedControl from '../../components/player/SpeedControl';
import { usePlayerStore } from '../../store/playerStore';
import { PLAYBACK_SPEED } from '../../constants/config';

// Mock usePlayerStore
jest.mock('../../store/playerStore', () => ({
  usePlayerStore: jest.fn(),
}));

// Mock react-native Slider
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  RN.Slider = ({ value, onValueChange, minimumValue, maximumValue, step }) => {
    return (
      <RN.View testID="slider">
        <RN.Text testID="slider-value">{value}</RN.Text>
        <RN.Text testID="slider-min">{minimumValue}</RN.Text>
        <RN.Text testID="slider-max">{maximumValue}</RN.Text>
        <RN.Text testID="slider-step">{step}</RN.Text>
      </RN.View>
    );
  };
  return RN;
});

describe('SpeedControl', () => {
  const mockSetPlaybackSpeed = jest.fn();
  const mockAdjustPlaybackSpeed = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    usePlayerStore.mockReturnValue({
      playbackSpeed: 1.0,
      setPlaybackSpeed: mockSetPlaybackSpeed,
      adjustPlaybackSpeed: mockAdjustPlaybackSpeed,
    });
  });

  it('应该渲染当前播放速度', () => {
    const { queryByText } = render(<SpeedControl />);

    expect(queryByText('1.00')).toBeTruthy();
    expect(queryByText('x')).toBeTruthy();
  });

  it('应该渲染速度标签', () => {
    const { queryByText } = render(<SpeedControl />);

    expect(queryByText('播放速度')).toBeTruthy();
  });

  it('应该渲染最小和最大速度标签', () => {
    const { queryByText } = render(<SpeedControl />);

    expect(queryByText(`${PLAYBACK_SPEED.MIN}x`)).toBeTruthy();
    expect(queryByText(`${PLAYBACK_SPEED.MAX}x`)).toBeTruthy();
  });

  it('应该渲染 -0.05 按钮', () => {
    const { queryByText } = render(<SpeedControl />);

    expect(queryByText('-0.05')).toBeTruthy();
  });

  it('应该渲染 +0.05 按钮', () => {
    const { queryByText } = render(<SpeedControl />);

    expect(queryByText('+0.05')).toBeTruthy();
  });

  it('应该渲染预设速度按钮', () => {
    const { queryByText } = render(<SpeedControl />);

    expect(queryByText('0.5x')).toBeTruthy();
    expect(queryByText('0.75x')).toBeTruthy();
    expect(queryByText('1.0x')).toBeTruthy();
    expect(queryByText('1.25x')).toBeTruthy();
    expect(queryByText('1.5x')).toBeTruthy();
    expect(queryByText('2.0x')).toBeTruthy();
  });

  it('应该在点击 +0.05 按钮时调整速度', () => {
    const { getByText } = render(<SpeedControl />);

    fireEvent.press(getByText('+0.05'));

    expect(mockAdjustPlaybackSpeed).toHaveBeenCalledWith(0.05);
  });

  it('应该在点击 -0.05 按钮时调整速度', () => {
    const { getByText } = render(<SpeedControl />);

    fireEvent.press(getByText('-0.05'));

    expect(mockAdjustPlaybackSpeed).toHaveBeenCalledWith(-0.05);
  });

  it('应该在点击预设按钮时设置速度', () => {
    const { getByText } = render(<SpeedControl />);

    fireEvent.press(getByText('1.5x'));

    expect(mockSetPlaybackSpeed).toHaveBeenCalledWith(1.5);
  });

  it('应该显示不同的速度值', () => {
    usePlayerStore.mockReturnValue({
      playbackSpeed: 2.0,
      setPlaybackSpeed: mockSetPlaybackSpeed,
      adjustPlaybackSpeed: mockAdjustPlaybackSpeed,
    });

    const { queryByText } = render(<SpeedControl />);

    expect(queryByText('2.00')).toBeTruthy();
  });

  it('应该显示非常规速度值（如 1.25）', () => {
    usePlayerStore.mockReturnValue({
      playbackSpeed: 1.25,
      setPlaybackSpeed: mockSetPlaybackSpeed,
      adjustPlaybackSpeed: mockAdjustPlaybackSpeed,
    });

    const { queryByText } = render(<SpeedControl />);

    expect(queryByText('1.25')).toBeTruthy();
  });
});
