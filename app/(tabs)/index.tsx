import { useMemo } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandMark } from "@/components/BrandHeader";
import { GlassCard } from "@/components/GlassCard";
import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { formatCurrency, formatKm } from "@/utils/formatting";
import { computeAvgDailyKm, getDaysUntilOilChange } from "@/utils/predictions";

const bikeImage = require("../../assets/bike/pridor-hero.png");

export default function Dashboard() {
  const profile = useBikeStore((state) => state.profile);
  const settings = useBikeStore((state) => state.settings);
  const fuelLogs = useBikeStore((state) => state.fuelLogs);
  const oilChanges = useBikeStore((state) => state.oilChanges);
  const currentKm = Math.max(0, ...fuelLogs.map((item) => item.odometerKm), ...oilChanges.map((item) => item.odometerKm));
  const lastOilKm = oilChanges.length ? Math.max(...oilChanges.map((item) => item.odometerKm)) : currentKm;
  const kmSinceOil = Math.max(currentKm - lastOilKm, 0);
  const rawRemaining = lastOilKm + settings.oilIntervalKm - currentKm;
  const remaining = Math.max(rawRemaining, 0);
  const avgDaily = useMemo(() => computeAvgDailyKm([...fuelLogs, ...oilChanges]), [fuelLogs, oilChanges]);
  const days = getDaysUntilOilChange(lastOilKm, settings.oilIntervalKm, avgDaily, currentKm);
  const lastFuel = fuelLogs[0];
  const hasData = fuelLogs.length > 0 || oilChanges.length > 0;
  const hasOilBaseline = oilChanges.length > 0;
  const monthlyFuelSpend = useMemo(() => {
    const now = new Date();
    return fuelLogs.reduce((sum, log) => {
      const date = new Date(log.loggedAt);
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()
        ? sum + log.totalCost
        : sum;
    }, 0);
  }, [fuelLogs]);
  const serviceState = getServiceState({ days, hasOilBaseline, rawRemaining, remaining });

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 150 }} showsVerticalScrollIndicator={false}>
        <View style={{ minHeight: 360 }}>
          <View style={{ left: 18, position: "absolute", right: 0, top: 28 }}>
            <Text style={{ color: "rgba(255,255,255,0.11)", fontFamily: theme.fonts.semibold, fontSize: 72, letterSpacing: -5 }}>Honda Pridor</Text>
            <LinearGradient colors={["transparent", theme.colors.background]} style={{ bottom: 0, height: 58, left: 0, position: "absolute", right: 0 }} />
          </View>

          <View style={{ alignItems: "center", flexDirection: "row", gap: 12, paddingHorizontal: 20, paddingTop: 12 }}>
            <BrandMark size={44} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 22, letterSpacing: -0.7 }}>{profile.name}</Text>
              <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 11, marginTop: 2 }}>{profile.cc}cc · personal motorcycle</Text>
            </View>
            <Pressable onPress={() => router.push("/garage")} style={{ backgroundColor: theme.colors.surface, borderRadius: 18, paddingHorizontal: 13, paddingVertical: 9 }}>
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.regular, fontSize: 10 }}>Edit</Text>
            </Pressable>
          </View>

          <View style={{ height: 285, marginTop: 10 }}>
            <Image resizeMode="contain" source={bikeImage} style={{ height: 260, left: -54, position: "absolute", top: 0, width: "128%" }} />
            <LinearGradient colors={["transparent", theme.colors.background]} start={{ x: 0.75, y: 0 }} end={{ x: 1, y: 0 }} style={{ bottom: 22, position: "absolute", right: 0, top: 0, width: 110 }} />
            <LinearGradient colors={["transparent", theme.colors.background]} style={{ bottom: 0, height: 100, left: 0, position: "absolute", right: 0 }} />
          </View>
        </View>

        <View style={{ gap: 18, paddingHorizontal: 20 }}>
          <StatusCard state={serviceState} />

          <View style={{ alignItems: "center", flexDirection: "row", gap: 10 }}>
            <Metric label="Odometer" value={hasData ? formatKm(currentKm) : "No km"} />
            <Metric label="Last petrol price" value={lastFuel ? `${formatCurrency(lastFuel.pricePerLitre)} / L` : "No fill"} featured />
            <Metric label="Spent this month" value={monthlyFuelSpend ? formatCurrency(monthlyFuelSpend) : "Rs. 0"} />
          </View>

          {!hasData && (
            <GlassCard style={{ gap: 12, padding: 16 }}>
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 17 }}>Start tracking your bike</Text>
              <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 12, lineHeight: 18 }}>Add your first fuel fill or oil change to calculate service health, mileage, and refuel history.</Text>
              <Pressable onPress={() => router.push("/add")} style={{ alignSelf: "flex-start", backgroundColor: "#E5E5EA", borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10 }}>
                <Text style={{ color: "#000", fontFamily: theme.fonts.semibold, fontSize: 12 }}>ADD FIRST ENTRY</Text>
              </Pressable>
            </GlassCard>
          )}

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type ServiceState = {
  borderColor: string;
  status: string;
  subtitle: string;
};

function getServiceState({
  days,
  hasOilBaseline,
  rawRemaining,
  remaining,
}: {
  days: number;
  hasOilBaseline: boolean;
  rawRemaining: number;
  remaining: number;
}): ServiceState {
  if (!hasOilBaseline) {
    return {
      borderColor: "rgba(255,255,255,0.10)",
      status: "Add oil log",
      subtitle: "Log your last oil change to predict service timing",
    };
  }

  if (rawRemaining <= 0) {
    return {
      borderColor: "#c0622f",
      status: "Overdue",
      subtitle: "Past your oil change interval",
    };
  }

  if (remaining < 200 || (days > 0 && days <= 14)) {
    return {
      borderColor: "#e8d5b0",
      status: "Service soon",
      subtitle: "Less than 200 km or 2 weeks remaining",
    };
  }

  return {
    borderColor: "rgba(255,255,255,0.10)",
    status: "You're good",
    subtitle: `Next oil change in ${formatKm(remaining)}${days ? ` · ~${days} days` : ""}`,
  };
}

function StatusCard({ state }: { state: ServiceState }) {
  return (
    <View style={{ backgroundColor: theme.colors.surface, borderColor: state.borderColor, borderRadius: 16, borderWidth: 1, gap: 6, paddingHorizontal: 16, paddingVertical: 15 }}>
      <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 28, letterSpacing: 1.5, lineHeight: 30 }}>{state.status}</Text>
      <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 13, lineHeight: 18 }}>{state.subtitle}</Text>
    </View>
  );
}

function Metric({ label, value, featured = false, sublabel }: { label: string; value: string; featured?: boolean; sublabel?: string }) {
  return (
    <View style={{ backgroundColor: featured ? theme.colors.elevated : theme.colors.surface, borderColor: theme.colors.cardBorder, borderRadius: 16, borderWidth: 1, flex: 1, height: featured ? 132 : 112, justifyContent: "space-between", padding: 13 }}>
      <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.regular, fontSize: 10, textAlign: "center" }}>{label}</Text>
      <View>
        {sublabel && <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 9, textAlign: "center" }}>{sublabel}</Text>}
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: featured ? 30 : 20, letterSpacing: -1, textAlign: "center" }}>{value}</Text>
      </View>
    </View>
  );
}
