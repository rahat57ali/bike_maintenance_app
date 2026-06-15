import { useMemo } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandMark } from "@/components/BrandHeader";
import { FilterPills } from "@/components/FilterPills";
import { GlassCard } from "@/components/GlassCard";
import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { formatCurrency, formatKm } from "@/utils/formatting";
import { computeAvgDailyKm, getDaysUntilOilChange, getMaintenanceScore } from "@/utils/predictions";

const bikeImage = require("../../assets/bike/pridor-hero.png");

export default function Dashboard() {
  const profile = useBikeStore((state) => state.profile);
  const settings = useBikeStore((state) => state.settings);
  const fuelLogs = useBikeStore((state) => state.fuelLogs);
  const oilChanges = useBikeStore((state) => state.oilChanges);
  const currentKm = Math.max(0, ...fuelLogs.map((item) => item.odometerKm), ...oilChanges.map((item) => item.odometerKm));
  const lastOilKm = Math.max(0, ...oilChanges.map((item) => item.odometerKm));
  const score = getMaintenanceScore(lastOilKm, settings.oilIntervalKm, currentKm);
  const remaining = Math.max(lastOilKm + settings.oilIntervalKm - currentKm, 0);
  const avgDaily = useMemo(() => computeAvgDailyKm([...fuelLogs, ...oilChanges]), [fuelLogs, oilChanges]);
  const days = getDaysUntilOilChange(lastOilKm, settings.oilIntervalKm, avgDaily, currentKm);
  const lastFuel = fuelLogs[0];

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <View style={{ flex: 1 }}>
        <View style={{ left: 14, position: "absolute", right: 0, top: 34 }}>
          <Text style={{ color: "rgba(255,255,255,0.18)", fontFamily: theme.fonts.semibold, fontSize: 88, letterSpacing: -6, lineHeight: 92 }}>Garage</Text>
          <LinearGradient colors={["transparent", theme.colors.background]} style={{ bottom: 0, height: 58, left: 0, position: "absolute", right: 0 }} />
        </View>
        <View style={{ flex: 1, paddingTop: 9 }}>
          <View style={{ paddingHorizontal: 18 }}>
          <View style={{ alignItems: "center", flexDirection: "row", gap: 12 }}>
            <BrandMark size={45} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 22, letterSpacing: -0.7 }}>{profile.name}</Text>
              <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 10, marginTop: 2 }}>{profile.cc}cc commuter</Text>
            </View>
            <Pressable onPress={() => router.push("/garage")} style={{ borderColor: theme.colors.cardBorder, borderRadius: 18, borderWidth: 0.5, padding: 10 }}>
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.regular, fontSize: 10 }}>Edit</Text>
            </Pressable>
          </View>
          </View>

          <View style={{ marginTop: 22 }}>
            <FilterPills />
          </View>

          <View style={{ height: 300, marginTop: 2 }}>
            <Image resizeMode="contain" source={bikeImage} style={{ height: 280, left: -52, position: "absolute", top: 0, width: "128%" }} />
            <LinearGradient colors={["transparent", theme.colors.background]} start={{ x: 0.72, y: 0 }} end={{ x: 1, y: 0 }} style={{ bottom: 25, position: "absolute", right: 0, top: 0, width: 105 }} />
            <LinearGradient colors={["transparent", theme.colors.background]} style={{ bottom: 0, height: 105, left: 0, position: "absolute", right: 0 }} />
            <View style={{ alignItems: "flex-end", bottom: 4, flexDirection: "row", gap: 10, left: 18, position: "absolute" }}>
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.light, fontSize: 79, letterSpacing: -6, lineHeight: 80 }}>{Math.round(score)}</Text>
              <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 28, marginBottom: 10 }}>%</Text>
              <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 11, marginBottom: 13 }}>Health score</Text>
            </View>
          </View>

          <View style={{ alignItems: "center", flexDirection: "row", gap: 8, height: 160, paddingHorizontal: 18 }}>
            <SideMetric label="Mileage" value={formatKm(currentKm)} />
            <GlassCard style={{ backgroundColor: theme.colors.elevated, borderRadius: 16, flex: 1.12, height: 160, justifyContent: "space-between", padding: 15 }}>
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.regular, fontSize: 13, textAlign: "center" }}>Next service</Text>
              <View>
                <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 9, textAlign: "center" }}>Days away</Text>
                <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.light, fontSize: 38, letterSpacing: -2, textAlign: "center" }}>{days || "--"}</Text>
              </View>
              <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 8, textAlign: "center" }}>{formatKm(remaining)} remaining</Text>
            </GlassCard>
            <SideMetric label="Last fill" value={lastFuel ? formatCurrency(lastFuel.totalCost) : "--"} />
          </View>

          <View style={{ alignItems: "center", marginTop: 18 }}>
            <View style={{ backgroundColor: theme.colors.alert, borderRadius: 20, paddingHorizontal: 15, paddingVertical: 6 }}>
              <Text style={{ color: "#000000", fontFamily: theme.fonts.semibold, fontSize: 10 }}>{score < 10 ? "Oil change due now" : "Oil change due soon"}</Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

function SideMetric({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder, borderRadius: 16, borderWidth: 1, flex: 1, height: 120, justifyContent: "space-between", opacity: 0.72, padding: 13 }}>
      <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.regular, fontSize: 11, textAlign: "center" }}>{label}</Text>
      <View>
        <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 8, textAlign: "center" }}>Total</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 20, marginTop: 7, textAlign: "center" }}>{value}</Text>
      </View>
    </View>
  );
}
