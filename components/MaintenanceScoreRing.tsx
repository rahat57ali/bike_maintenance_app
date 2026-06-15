import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, { useAnimatedProps, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";

import { theme } from "@/constants/theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const radius = 47;
const circumference = 2 * Math.PI * radius;

export function MaintenanceScoreRing({ score }: { score: number }) {
  const progress = useSharedValue(0);
  const color = score < 30 ? theme.colors.alert : score <= 70 ? theme.colors.accent : theme.colors.text;
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value / 100),
  }));

  useEffect(() => {
    progress.value = withTiming(score, { duration: 600 });
  }, [progress, score]);

  return (
    <View style={{ alignItems: "center", height: 116, justifyContent: "center", width: 116 }}>
      <Svg height={116} width={116} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={58} cy={58} r={radius} fill="none" stroke={theme.colors.divider} strokeWidth={6} />
        <AnimatedCircle animatedProps={animatedProps} cx={58} cy={58} r={radius} fill="none" stroke={color} strokeDasharray={circumference} strokeLinecap="round" strokeWidth={6} />
      </Svg>
      <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 43, lineHeight: 44 }}>{Math.round(score)}%</Text>
      <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.regular, fontSize: 7, letterSpacing: 1.5 }}>HEALTH SCORE</Text>
    </View>
  );
}
