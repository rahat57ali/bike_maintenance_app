import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Svg, { Circle, G, Line, Polyline, Text as SvgText } from "react-native-svg";

import { theme } from "@/constants/theme";
import { FuelLog } from "@/store/types";
import { formatCurrency } from "@/utils/formatting";

type ChartTab = "fuel" | "price" | "average";
type Point = {
  date: string;
  label: string;
  value: number;
};

const chartTabs: { key: ChartTab; label: string }[] = [
  { key: "fuel", label: "Fuel" },
  { key: "price", label: "Price" },
  { key: "average", label: "Average" },
];

export function PriceTrendChart({ logs }: { logs: FuelLog[] }) {
  const [activeTab, setActiveTab] = useState<ChartTab>("price");
  const sortedLogs = getSortedFuelLogs(logs);

  return (
    <View style={{ gap: 14 }}>
      <View style={{ backgroundColor: theme.colors.surface, borderRadius: 22, flexDirection: "row", padding: 4, borderColor: "rgba(255,255,255,0.06)", borderWidth: 1 }}>
        {chartTabs.map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={({ pressed }) => ({
                backgroundColor: isSelected ? "#e8d5b0" : pressed ? "rgba(255,255,255,0.06)" : "transparent",
                borderRadius: 22,
                flex: 1,
                opacity: pressed ? 0.7 : 1,
                paddingVertical: 10,
              })}
            >
              <Text style={{ color: isSelected ? "#111111" : "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 11, textAlign: "center" }}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {activeTab === "average" ? (
        <AverageEfficiencyChart logs={sortedLogs} />
      ) : activeTab === "fuel" ? (
        <FuelVolumeChart logs={sortedLogs} />
      ) : (
        <PetrolPriceChart logs={sortedLogs} />
      )}
    </View>
  );
}

function PetrolPriceChart({ logs }: { logs: FuelLog[] }) {
  const points = logs.slice(-12).map((log) => ({
    date: log.date,
    label: formatCurrency(log.pricePerLitre).replace(".00", ""),
    value: log.pricePerLitre,
  }));

  return (
    <LineChart
      emptyText="No fuel entries yet."
      points={points}
      title="PETROL PRICE TREND - RS/L"
      yLabelFormatter={(value) => formatCurrency(value).replace(".00", "")}
    />
  );
}

function AverageEfficiencyChart({ logs }: { logs: FuelLog[] }) {
  const points = logs
    .slice(1)
    .map((log, index) => {
      const previous = logs[index];
      const distance = log.odometerKm - previous.odometerKm;
      const value = distance > 0 && previous.litres > 0 ? distance / previous.litres : 0;
      return {
        date: log.date,
        label: value ? value.toFixed(1) : "--",
        value,
      };
    })
    .filter((point) => point.value > 0)
    .slice(-12);

  return (
    <LineChart
      emptyText="Add at least 2 fuel entries to see efficiency trends"
      points={points}
      title="AVERAGE EFFICIENCY - KM/L"
      yLabelFormatter={(value) => `${value.toFixed(1)}`}
    />
  );
}

function FuelVolumeChart({ logs }: { logs: FuelLog[] }) {
  const points = logs.slice(-12).map((log) => ({
    date: log.date,
    label: `${trimDecimal(log.litres)}L`,
    value: log.litres,
  }));

  return (
    <LineChart
      emptyText="No fuel entries yet."
      points={points}
      title="FUEL FILLS - LITRES"
      yLabelFormatter={(value) => `${trimDecimal(value)}L`}
    />
  );
}

function LineChart({
  emptyText,
  points,
  title,
  yLabelFormatter,
}: {
  emptyText: string;
  points: Point[];
  title: string;
  yLabelFormatter: (value: number) => string;
}) {
  const chartHeight = 182;
  const leftPadding = 42;
  const rightPadding = 14;
  const topPadding = 34;
  const bottomPadding = 42;
  
  const values = points.map((point) => point.value);
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 0;
  const range = Math.max(max - min, 1);

  // We render the points dynamically. Using 45px spacing fits 6-7 points comfortably on modern screens.
  const pointWidth = 45;
  const plotWidth = Math.max(260, points.length * pointWidth);
  const scrollableWidth = plotWidth + leftPadding + rightPadding;
  const plotHeight = chartHeight - topPadding - bottomPadding;

  const coords = points.map((point, index) => {
    const x = points.length === 1 
      ? leftPadding + plotWidth / 2 
      : leftPadding + (index / (points.length - 1)) * plotWidth;
    const y = topPadding + plotHeight - ((point.value - min) / range) * plotHeight;
    return { ...point, x, y };
  });
  const polyline = coords.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <View style={{ ...theme.styles.glassCard, borderRadius: 16, gap: 12, padding: 12 }}>
      <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.regular, fontSize: 9, letterSpacing: 2.5 }}>{title}</Text>
      
      {points.length ? (
        <View style={{ position: "relative", height: chartHeight }}>
          {/* Fixed Y Axis labels */}
          <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: leftPadding, justifyContent: "space-between", zIndex: 10, paddingVertical: topPadding - 10 }}>
            <Text style={{ color: "rgba(255,255,255,0.5)", fontSize: 9, fontFamily: "Inter_600SemiBold" }}>{yLabelFormatter(max)}</Text>
            <Text style={{ color: "rgba(255,255,255,0.5)", fontSize: 9, fontFamily: "Inter_600SemiBold" }}>{yLabelFormatter(min)}</Text>
          </View>

          {/* Scrollable Graph */}
          <View style={{ flex: 1, marginLeft: leftPadding }}>
            <ScrollView
              ref={(ref) => {
                if (ref) {
                  // Delay slightly to ensure layout completes
                  setTimeout(() => ref.scrollToEnd({ animated: false }), 50);
                }
              }}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: rightPadding }}
            >
              <Svg height={chartHeight} width={scrollableWidth}>
                <Line x1={leftPadding} x2={scrollableWidth - rightPadding} y1={topPadding} y2={topPadding} stroke="rgba(255,255,255,0.08)" strokeWidth={0.7} />
                <Line x1={leftPadding} x2={scrollableWidth - rightPadding} y1={topPadding + plotHeight} y2={topPadding + plotHeight} stroke="rgba(255,255,255,0.08)" strokeWidth={0.7} />
                {coords.length > 1 && <Polyline points={polyline} fill="none" stroke="#e8d5b0" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />}
                {coords.map((point) => (
                  <G key={`${point.date}-${point.value}-${point.x}`}>
                    <SvgText fill="#FFFFFF" fontSize={9} fontWeight="600" textAnchor="middle" x={point.x} y={Math.max(10, point.y - 10)}>{point.label}</SvgText>
                    <Circle cx={point.x} cy={point.y} fill="#e8d5b0" r={3.8} />
                    <SvgText fill="rgba(255,255,255,0.5)" fontSize={9} textAnchor="middle" x={point.x} y={chartHeight - 12}>{formatChartDate(point.date)}</SvgText>
                  </G>
                ))}
              </Svg>
            </ScrollView>
          </View>
        </View>
      ) : (
        <Text style={{ color: theme.colors.muted, fontFamily: theme.fonts.light, paddingVertical: 48, textAlign: "center" }}>{emptyText}</Text>
      )}
    </View>
  );
}

function getSortedFuelLogs(logs: FuelLog[]) {
  return [...logs]
    .filter((log) => log.type === "fuel" && log.odometerKm > 0)
    .sort((a, b) => a.date.localeCompare(b.date) || a.odometerKm - b.odometerKm || a.id.localeCompare(b.id));
}

function formatChartDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en", { day: "2-digit", month: "short" }).format(parsed);
}

function trimDecimal(value: number) {
  return Number.isInteger(value) ? `${value}` : value.toFixed(1);
}
