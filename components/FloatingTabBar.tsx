import { Pressable, Text, View } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";

import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { getMaintenanceScore } from "@/utils/predictions";

const labels: Record<string, string> = {
  index: "Garage",
  history: "History",
  add: "Add",
  garage: "Profile",
};

function GarageIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M4 10.5 12 4l8 6.5" stroke="#1A1A1A" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M6.5 10.5V20h11v-9.5" stroke="#1A1A1A" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M9 20v-5h6v5" stroke="#1A1A1A" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const fuelLogs = useBikeStore((store) => store.fuelLogs);
  const oilChanges = useBikeStore((store) => store.oilChanges);
  const intervalKm = useBikeStore((store) => store.settings.oilIntervalKm);
  const currentKm = Math.max(0, ...fuelLogs.map((item) => item.odometerKm), ...oilChanges.map((item) => item.odometerKm));
  const lastOilKm = oilChanges.length ? Math.max(...oilChanges.map((item) => item.odometerKm)) : currentKm;
  const score = getMaintenanceScore(lastOilKm, intervalKm, currentKm);
  const showOilAlert = oilChanges.length > 0 && currentKm > 0 && score <= 20;

  return (
    <View style={{ alignItems: "center", bottom: 24, left: 0, position: "absolute", right: 0 }}>
      {showOilAlert && (
        <View style={{ alignItems: "center", backgroundColor: "#3D2800", borderRadius: 20, flexDirection: "row", gap: 8, marginBottom: 10, paddingHorizontal: 18, paddingVertical: 8 }}>
          <View style={{ backgroundColor: "#D4923C", borderRadius: 4, height: 7, width: 7 }} />
          <Text style={{ color: "#D4923C", fontFamily: theme.fonts.semibold, fontSize: 13 }}>Oil change due soon</Text>
        </View>
      )}

      <View style={{ alignItems: "center", alignSelf: "center", backgroundColor: "#141414", borderColor: "rgba(255,255,255,0.10)", borderRadius: 28, borderWidth: 1, flexDirection: "row", height: 52, justifyContent: "space-between", padding: 5, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.6, shadowRadius: 20, width: 304 }}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const label = labels[route.name] ?? route.name;

          if (focused) {
            return (
              <Pressable key={route.key} onPress={() => navigation.navigate(route.name)} style={{ borderRadius: 22, flexShrink: 0, overflow: "hidden" }}>
                <LinearGradient colors={["#D8D8D8", "#A8A8A8", "#C0C0C0"]} locations={[0, 0.5, 1]} style={{ alignItems: "center", borderRadius: 22, flexDirection: "row", gap: 5, minHeight: 42, paddingHorizontal: 14, paddingVertical: 8 }}>
                  <LinearGradient colors={["rgba(255,255,255,0.35)", "transparent"]} style={{ borderRadius: 22, bottom: 0, left: 0, position: "absolute", right: 0, top: 0 }} />
                  {route.name === "index" && <GarageIcon />}
                  <Text style={{ color: "#111111", fontFamily: theme.fonts.semibold, fontSize: 13 }}>{label}</Text>
                </LinearGradient>
              </Pressable>
            );
          }

          return (
            <Pressable key={route.key} onPress={() => navigation.navigate(route.name)} style={{ alignItems: "center", flexShrink: 0, paddingHorizontal: 9, paddingVertical: 8 }}>
              <Text style={{ color: "rgba(255,255,255,0.75)", fontFamily: theme.fonts.regular, fontSize: 13 }}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
