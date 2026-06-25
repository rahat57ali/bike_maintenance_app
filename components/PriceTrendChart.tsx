import { Text, View } from "react-native";
import Svg, { Circle, Line, Polyline } from "react-native-svg";

import { theme } from "@/constants/theme";
import { FuelLog } from "@/store/types";

export function PriceTrendChart({ logs }: { logs: FuelLog[] }) {
  const data = [...logs].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)).slice(-12);
  const values = data.map((item) => item.pricePerLitre);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const points = values
    .map((value, index) => {
      const x = values.length === 1 ? 150 : 10 + (index / (values.length - 1)) * 280;
      const y = 100 - ((value - min) / Math.max(max - min, 1)) * 78;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.regular, fontSize: 9, letterSpacing: 2.5 }}>PETROL PRICE TREND · RS/L</Text>
      {data.length ? (
        <Svg height={112} viewBox="0 0 300 112" width="100%">
          {[25, 60, 95].map((y) => <Line key={y} x1={0} x2={300} y1={y} y2={y} stroke={theme.colors.divider} strokeWidth={0.7} />)}
          <Polyline points={points} fill="none" stroke={theme.colors.chrome} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} />
          {points.split(" ").map((point) => {
            const [cx, cy] = point.split(",").map(Number);
            return <Circle key={point} cx={cx} cy={cy} r={3.8} fill={theme.colors.chrome} />;
          })}
        </Svg>
      ) : (
        <Text style={{ color: theme.colors.muted, fontFamily: theme.fonts.light, paddingVertical: 38, textAlign: "center" }}>No fuel entries yet.</Text>
      )}
    </View>
  );
}
