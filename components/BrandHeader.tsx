import { Text, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { theme } from "@/constants/theme";

export function BrandMark({ size = 52, framed = true }: { size?: number; framed?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 52 52" fill="none">
      {framed && (
        <Rect
          x={1}
          y={1}
          width={50}
          height={50}
          rx={14}
          fill="rgba(255,255,255,0.05)"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={0.5}
        />
      )}
      <Circle cx={14} cy={36} r={6} stroke={theme.colors.text} strokeWidth={1.5} />
      <Circle cx={38} cy={36} r={6} stroke={theme.colors.text} strokeWidth={1.5} />
      <Circle cx={14} cy={36} r={2} fill={theme.colors.text} />
      <Circle cx={38} cy={36} r={2} fill={theme.colors.text} />
      <Path d="M20 36 L24 24 L28 28 L33 20 L38 30" stroke={theme.colors.text} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M14 36 L20 36" stroke={theme.colors.text} strokeWidth={1.5} strokeLinecap="round" />
      <Path d="M32 36 L38 36" stroke="rgba(255,255,255,0.55)" strokeWidth={1} strokeLinecap="round" />
      <Path d="M24 24 L20 24 L18 30" stroke="rgba(255,255,255,0.5)" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function BrandLockup({ markSize = 52, compact = false }: { markSize?: number; compact?: boolean }) {
  return (
    <View style={{ alignItems: "center" }}>
      <BrandMark size={markSize} />
      <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: compact ? 20 : 30, letterSpacing: compact ? 4 : 5, lineHeight: compact ? 22 : 31, marginLeft: compact ? 4 : 5, marginTop: compact ? 7 : 14 }}>FARAZIO</Text>
      <View style={{ backgroundColor: "rgba(255,255,255,0.15)", height: 0.5, marginVertical: compact ? 6 : 10, width: 32 }} />
      <Text style={{ color: "rgba(255,255,255,0.35)", fontFamily: theme.fonts.light, fontSize: compact ? 8 : 10, letterSpacing: 4, marginLeft: 4 }}>MOTO</Text>
    </View>
  );
}

export function BrandHeader({ action }: { action?: React.ReactNode }) {
  return (
    <View style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between" }}>
      <View style={{ alignItems: "center", flexDirection: "row", gap: 11 }}>
        <BrandMark size={42} />
        <View>
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 22, letterSpacing: 4, marginLeft: 4 }}>FARAZIO</Text>
          <View style={{ backgroundColor: "rgba(255,255,255,0.15)", height: 0.5, marginVertical: 4, width: 28 }} />
          <Text style={{ color: "rgba(255,255,255,0.35)", fontFamily: theme.fonts.light, fontSize: 7, letterSpacing: 3 }}>MOTO</Text>
        </View>
      </View>
      {action}
    </View>
  );
}
