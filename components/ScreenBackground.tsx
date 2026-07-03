import React from "react";
import { StyleSheet } from "react-native";
import Svg, { Rect, Defs, RadialGradient, Stop } from "react-native-svg";

export function ScreenBackground() {
  return (
    <Svg style={StyleSheet.absoluteFillObject} pointerEvents="none">
      <Defs>
        <RadialGradient
          id="warm-radial"
          cx="30%"
          cy="20%"
          rx="70%"
          ry="70%"
          fx="30%"
          fy="20%"
        >
          <Stop offset="0%" stopColor="rgba(40,38,35,0.9)" />
          <Stop offset="60%" stopColor="#080808" />
          <Stop offset="100%" stopColor="#080808" />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#warm-radial)" />
    </Svg>
  );
}
