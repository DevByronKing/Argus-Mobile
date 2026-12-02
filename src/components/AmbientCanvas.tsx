import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, {
  Defs,
  Line,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { useAppTheme } from '@/theme/tokens';

interface AmbientCanvasProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  showGrid?: boolean;
}

const BLUEPRINT_DIAMONDS = [
  { x: 80, y: 80 },
  { x: 320, y: 40 },
  { x: 240, y: 160 },
] as const;

/**
 * Ambient Mesh + Blueprint Grid com marcadores diamante proprietários do Argus.
 */
export function AmbientCanvas({
  children,
  style,
  showGrid = true,
}: AmbientCanvasProps) {
  const { colors, isDark } = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.bgCanvas }, style]}>
      <View style={styles.backdrop} pointerEvents="none">
        <Svg width="100%" height={340} viewBox="0 0 400 340" preserveAspectRatio="none">
          <Defs>
            <RadialGradient id="auraBlue" cx="18%" cy="10%" rx="65%" ry="55%">
              <Stop
                offset="0%"
                stopColor={isDark ? '#2563EB' : '#3B82F6'}
                stopOpacity={isDark ? '0.22' : '0.11'}
              />
              <Stop
                offset="100%"
                stopColor={isDark ? '#080C14' : '#F8FAFC'}
                stopOpacity="0"
              />
            </RadialGradient>
            <RadialGradient id="auraCyan" cx="88%" cy="16%" rx="55%" ry="48%">
              <Stop
                offset="0%"
                stopColor={isDark ? '#38BDF8' : '#0284C7'}
                stopOpacity={isDark ? '0.16' : '0.09'}
              />
              <Stop
                offset="100%"
                stopColor={isDark ? '#080C14' : '#F8FAFC'}
                stopOpacity="0"
              />
            </RadialGradient>
            <RadialGradient id="auraEmerald" cx="55%" cy="72%" rx="50%" ry="42%">
              <Stop
                offset="0%"
                stopColor="#10B981"
                stopOpacity={isDark ? '0.10' : '0.06'}
              />
              <Stop
                offset="100%"
                stopColor={isDark ? '#080C14' : '#F8FAFC'}
                stopOpacity="0"
              />
            </RadialGradient>
          </Defs>

          <Rect x="0" y="0" width="400" height="340" fill="url(#auraBlue)" />
          <Rect x="0" y="0" width="400" height="340" fill="url(#auraCyan)" />
          <Rect x="0" y="0" width="400" height="340" fill="url(#auraEmerald)" />

          {showGrid &&
            [40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => (
              <Line
                key={`vx-${x}`}
                x1={x}
                y1="0"
                x2={x}
                y2="240"
                stroke={isDark ? '#1E293B' : '#E2E8F0'}
                strokeOpacity={isDark ? 0.32 : 0.45}
                strokeWidth="0.7"
              />
            ))}
          {showGrid &&
            [40, 80, 120, 160, 200].map((y) => (
              <Line
                key={`hy-${y}`}
                x1="0"
                y1={y}
                x2="400"
                y2={y}
                stroke={isDark ? '#1E293B' : '#E2E8F0'}
                strokeOpacity={isDark ? 0.32 : 0.45}
                strokeWidth="0.7"
              />
            ))}
          {showGrid &&
            BLUEPRINT_DIAMONDS.map(({ x, y }) => (
              <Polygon
                key={`dm-${x}-${y}`}
                points={`${x},${y - 3.5} ${x + 2.5},${y} ${x},${y + 3.5} ${x - 2.5},${y}`}
                fill={isDark ? '#38BDF8' : '#2563EB'}
                fillOpacity={isDark ? 0.24 : 0.16}
              />
            ))}
        </Svg>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 340,
  },
});
