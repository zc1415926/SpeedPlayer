import { formatDuration, formatSpeed, clamp } from '../../utils/timeFormat';

describe('timeFormat utils', () => {
  describe('formatDuration', () => {
    it('应该正确格式化秒数为 mm:ss 格式', () => {
      expect(formatDuration(125)).toBe('02:05');
      expect(formatDuration(0)).toBe('00:00');
      expect(formatDuration(59)).toBe('00:59');
      expect(formatDuration(60)).toBe('01:00');
    });

    it('应该正确格式化超过1小时的时长为 h:mm:ss 格式', () => {
      expect(formatDuration(3661)).toBe('1:01:01');
      expect(formatDuration(3600)).toBe('1:00:00');
      expect(formatDuration(7325)).toBe('2:02:05');
    });

    it('应该处理无效输入', () => {
      expect(formatDuration(null)).toBe('00:00');
      expect(formatDuration(undefined)).toBe('00:00');
      expect(formatDuration(NaN)).toBe('00:00');
    });

    it('应该正确处理小数', () => {
      expect(formatDuration(90.5)).toBe('01:30');
      expect(formatDuration(120.9)).toBe('02:00');
    });
  });

  describe('formatSpeed', () => {
    it('应该格式化播放速度为两位小数', () => {
      expect(formatSpeed(1.0)).toBe('1.00x');
      expect(formatSpeed(1.5)).toBe('1.50x');
      expect(formatSpeed(0.5)).toBe('0.50x');
      expect(formatSpeed(2.75)).toBe('2.75x');
    });

    it('应该处理边界值', () => {
      expect(formatSpeed(0.25)).toBe('0.25x');
      expect(formatSpeed(3.0)).toBe('3.00x');
    });
  });

  describe('clamp', () => {
    it('应该限制数值在指定范围内', () => {
      expect(clamp(5, 0, 10)).toBe(5);
      expect(clamp(-5, 0, 10)).toBe(0);
      expect(clamp(15, 0, 10)).toBe(10);
    });

    it('应该处理边界值', () => {
      expect(clamp(0, 0, 10)).toBe(0);
      expect(clamp(10, 0, 10)).toBe(10);
    });

    it('应该处理浮点数', () => {
      expect(clamp(0.5, 0.25, 3.0)).toBe(0.5);
      expect(clamp(0.1, 0.25, 3.0)).toBe(0.25);
      expect(clamp(5.0, 0.25, 3.0)).toBe(3.0);
    });
  });
});
