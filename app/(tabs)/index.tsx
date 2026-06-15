import { useMemo } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandMark } from "@/components/BrandHeader";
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
      <LinearGradient colors={["rgba(255,255,255,0.13)", "#090c0a", theme.colors.background]} locations={[0, 0.3, 0.72]} style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 9 }}>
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

          <View style={{ height: 325, marginHorizontal: -18, marginTop: 4 }}>
            <LinearGradient colors={["rgba(255,255,255,0.09)", "transparent"]} style={{ borderRadius: 180, height: 260, left: "8%", position: "absolute", right: "8%", top: 25 }} />
            <Image resizeMode="contain" source={bikeImage} style={{ height: 300, left: -65, position: "absolute", top: 0, width: "132%" }} />
            <LinearGradient colors={["transparent", "rgba(3,5,4,0.96)"]} style={{ bottom: 0, height: 115, left: -18, position: "absolute", right: -18 }} />
            <View style={{ alignItems: "flex-end", bottom: 8, flexDirection: "row", gap: 10, left: 4, position: "absolute" }}>
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.light, fontSize: 79, letterSpacing: -6, lineHeight: 80 }}>{Math.round(score)}</Text>
              <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 28, marginBottom: 10 }}>%</Text>
              <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 11, marginBottom: 13 }}>Health score</Text>
            </View>
          </View>

          <View style={{ alignItems: "stretch", flexDirection: "row", gap: 8, height: 155 }}>
            <SideMetric label="Mileage" value={formatKm(currentKm)} />
            <GlassCard style={{ backgroundColor: "rgba(31,42,38,0.96)", borderRadius: 18, flex: 1.12, justifyContent: "space-between", padding: 15 }}>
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
            <View style={{ backgroundColor: score < 10 ? theme.colors.alert : "rgba(192,98,47,0.78)", borderRadius: 20, paddingHorizontal: 15, paddingVertical: 6 }}>
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.regular, fontSize: 10 }}>{score < 10 ? "Oil change due now" : "Oil change due soon"}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

function SideMetric({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ borderColor: theme.colors.divider, borderRadius: 18, borderWidth: 0.5, flex: 1, justifyContent: "space-between", opacity: 0.48, padding: 13 }}>
      <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.regular, fontSize: 11, textAlign: "center" }}>{label}</Text>
      <View>
        <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 8, textAlign: "center" }}>Total</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 20, marginTop: 7, textAlign: "center" }}>{value}</Text>
      </View>
    </View>
  );
}
