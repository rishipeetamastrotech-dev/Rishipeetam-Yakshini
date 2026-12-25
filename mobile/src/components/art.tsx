import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { colors } from '../theme/theme';

const petal = 'M0 -30 C 22 -52 22 -74 0 -96 C -22 -74 -22 -52 0 -30 Z';

export function MandalaBg({ size = 360, opacity = 0.08 }: { size?: number; opacity?: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: -size / 3, right: -size / 3, opacity }}>
      <Svg width={size} height={size} viewBox="-100 -100 200 200">
        <G stroke={colors.gold} strokeWidth={0.6} fill="none">
          {[30, 52, 74, 96].map((r) => <Circle key={r} r={r} />)}
          {Array.from({ length: 16 }, (_, i) => <Path key={i} transform={`rotate(${i * 22.5})`} d={petal} />)}
        </G>
      </Svg>
    </View>
  );
}

/** Modern geometric drawing: square gate, lotus ring, circles and triangles. Not a scriptural yantra. */
export function Yantra({ size, petals = 8, triangles = 2, letters }: { size: number; petals?: number; triangles?: number; letters?: string }) {
  return (
    <Svg width={size} height={size} viewBox="-110 -110 220 220">
      <Rect x={-106} y={-106} width={212} height={212} fill={colors.royal} stroke={colors.gold} strokeWidth={2} />
      <G stroke={colors.gold} strokeWidth={1.2} fill="none">
        <Circle r={97} />
        <Circle r={30} />
        {Array.from({ length: petals }, (_, i) => <Path key={i} transform={`rotate(${(i * 360) / petals})`} d={petal} />)}
        {Array.from({ length: triangles }, (_, i) => (
          <Path key={i} transform={`rotate(${(i * 360) / (triangles * (triangles === 2 ? 1 : 3))})`} d="M0 -28 L24.2 14 L-24.2 14 Z" stroke={colors.softGold} />
        ))}
        <Circle r={3} fill={colors.lightGold} />
        {letters && Array.from({ length: petals }, (_, i) => {
          const t = (i * 2 * Math.PI) / petals;
          return <SvgText key={`l${i}`} x={64 * Math.sin(t)} y={-64 * Math.cos(t) + 5} fill={colors.lightGold} stroke="none" fontSize={14} textAnchor="middle">{letters}</SvgText>;
        })}
      </G>
    </Svg>
  );
}
