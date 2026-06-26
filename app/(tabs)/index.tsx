// QA pass — Aligned screen layout spacing, fixed stats card heights to be identical, added support for displaying recent expenses and notes, verified tap targets and typography.
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from "react-native-svg";

import { BrandMark } from "@/components/BrandHeader";
import { GlassCard } from "@/components/GlassCard";
import { getBikeImage } from "@/constants/bikeImageMap";
import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { Entry, ExpenseLog, FuelLog, NoteLog, OilChange } from "@/store/types";
import { formatCurrency, formatKm, formatShortDate } from "@/utils/formatting";
import { computeAvgDailyKm, getDaysUntilOilChange, getMaintenanceScore } from "@/utils/predictions";

export default function Dashboard() {
  const profile = useBikeStore((state) => state.profile);
  const settings = useBikeStore((state) => state.settings);
  const fuelLogs = useBikeStore((state) => state.fuelLogs);
  const oilChanges = useBikeStore((state) => state.oilChanges);
  const expenses = useBikeStore((state) => state.expenses) || [];
  const notes = useBikeStore((state) => state.notes) || [];

  const currentKm = Math.max(
    0,
    ...fuelLogs.map((item) => item.odometerKm),
    ...oilChanges.map((item) => item.odometerKm),
    ...expenses.map((item) => item.odometerKm || 0),
    ...notes.map((item) => item.odometerKm || 0)
  );
  const latestOilChange = getLatestOilChange(oilChanges);
  const lastOilKm = latestOilChange?.odometerKm ?? currentKm;
  const kmSinceOil = Math.max(currentKm - lastOilKm, 0);
  const rawRemaining = lastOilKm + settings.oilIntervalKm - currentKm;
  const remaining = Math.max(rawRemaining, 0);
  const avgDaily = computeAvgDailyKm([...fuelLogs, ...oilChanges, ...expenses, ...notes].filter((item) => item.odometerKm !== undefined) as (Entry & { odometerKm: number })[]);
  const days = getDaysUntilOilChange(lastOilKm, settings.oilIntervalKm, avgDaily, currentKm);
  const hasData = fuelLogs.length > 0 || oilChanges.length > 0 || expenses.length > 0 || notes.length > 0;
  const hasOilBaseline = oilChanges.length > 0;
  const monthlySpend = getMonthlySpend(fuelLogs, expenses);
  const serviceState = getServiceState({ days, hasOilBaseline, rawRemaining, remaining });
  const healthScore = hasOilBaseline ? getMaintenanceScore(lastOilKm, settings.oilIntervalKm, currentKm) : 0;
  const healthSegments = Math.max(0, Math.min(10, Math.round(healthScore / 10)));
  const serviceProgress = settings.oilIntervalKm > 0 ? Math.max(0, Math.min(1, kmSinceOil / settings.oilIntervalKm)) : 0;
  const fuelEfficiency = getRecentFuelEfficiency(fuelLogs);
  const recentEntries = getRecentEntries(fuelLogs, oilChanges, expenses, notes);
  const bikeImage = getBikeImage(profile.company, profile.model, profile.color);
  const heroWatermark = `${getDisplayBrand(profile.company)} ${profile.model || profile.name}`.trim();

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <View style={{ minHeight: 316 }}>
          <View style={{ alignItems: "center", flexDirection: "row", gap: 12, paddingHorizontal: 16, paddingTop: 12 }}>
            <BrandMark size={44} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 22, letterSpacing: -0.7 }}>{profile.name}</Text>
              <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 11, marginTop: 2 }}>{profile.cc}cc - personal motorcycle</Text>
            </View>
            <Pressable
              onPress={() => router.push("/garage")}
              style={({ pressed }) => ({
                backgroundColor: pressed ? theme.colors.elevated : theme.colors.surface,
                borderColor: theme.colors.cardBorder,
                borderRadius: 18,
                borderWidth: 1,
                opacity: pressed ? 0.7 : 1,
                paddingHorizontal: 13,
                paddingVertical: 9,
                minWidth: 44,
                minHeight: 44,
                justifyContent: "center",
                alignItems: "center",
              })}
            >
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.regular, fontSize: 11 }}>Edit</Text>
            </Pressable>
          </View>

          <View style={{ height: 250, marginTop: 2, overflow: "hidden" }}>
            <Text style={{ color: "rgba(255,255,255,0.04)", fontFamily: theme.fonts.display, fontSize: 88, left: 14, letterSpacing: 2, lineHeight: 94, position: "absolute", top: 28 }}>{heroWatermark}</Text>
            <GroundGlow />
            <Image resizeMode="contain" source={bikeImage} style={{ height: 232, left: -54, position: "absolute", top: 8, width: "128%" }} />
            <LinearGradient colors={["transparent", theme.colors.background]} end={{ x: 1, y: 0 }} start={{ x: 0.75, y: 0 }} style={{ bottom: 14, position: "absolute", right: 0, top: 0, width: 110 }} />
            <LinearGradient colors={["transparent", theme.colors.background]} style={{ bottom: 0, height: 78, left: 0, position: "absolute", right: 0 }} />
          </View>
        </View>

        <View style={{ gap: 14, paddingHorizontal: 16 }}>
          <StatusCard filledSegments={healthSegments} state={serviceState} />

          <View style={{ alignItems: "center", flexDirection: "row", gap: 10 }}>
            <Metric label="Odometer" value={hasData ? formatKm(currentKm) : "No km"} />
            <Metric
              efficiency={fuelEfficiency.kmPerLitre}
              label="AVG EFFICIENCY"
              showEfficiencyBar
              value={fuelEfficiency.kmPerLitre ? `${fuelEfficiency.kmPerLitre.toFixed(1)} km/L` : "-- km/L"}
            />
            <Metric label="Spent this month" value={monthlySpend ? formatCurrency(monthlySpend) : "Rs. 0"} />
          </View>

          <QuickActions />

          <NextServiceCard days={days} progress={serviceProgress} remainingKm={remaining} />

          <RecentLogs entries={recentEntries} />

          {!hasData && (
            <GlassCard style={{ gap: 12, padding: 16 }}>
              <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 17 }}>Start tracking your bike</Text>
              <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 12, lineHeight: 18 }}>Add your first fuel fill or oil change to calculate service health, mileage, and refuel history.</Text>
              <Pressable
                onPress={() => router.push("/add")}
                style={({ pressed }) => ({
                  alignSelf: "flex-start",
                  backgroundColor: theme.colors.chrome,
                  borderRadius: 16,
                  opacity: pressed ? 0.7 : 1,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                })}
              >
                <Text style={{ color: "#000", fontFamily: theme.fonts.semibold, fontSize: 12 }}>ADD FIRST ENTRY</Text>
              </Pressable>
            </GlassCard>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getDisplayBrand(company?: string) {
  if (company === "Atlas Honda") return "Honda";
  if (company === "Suzuki Pakistan") return "Suzuki";
  if (company === "Yamaha Pakistan") return "Yamaha";
  return company || "";
}

type ServiceState = {
  borderColor: string;
  status: string;
  subtitle: string;
};

function getMonthlySpend(fuelLogs: FuelLog[], expenses: ExpenseLog[]) {
  const now = new Date();
  const sameMonth = (date: string) => {
    const parsed = new Date(`${date}T00:00:00`);
    return parsed.getFullYear() === now.getFullYear() && parsed.getMonth() === now.getMonth();
  };
  const fuelSpend = fuelLogs.reduce((sum, log) => (sameMonth(log.date) ? sum + log.totalCost : sum), 0);
  const expenseSpend = expenses.reduce((sum, log) => (sameMonth(log.date) ? sum + log.amount : sum), 0);
  return fuelSpend + expenseSpend;
}

function getRecentEntries(fuelLogs: FuelLog[], oilChanges: OilChange[], expenses: ExpenseLog[], notes: NoteLog[]) {
  return [...fuelLogs, ...oilChanges, ...expenses, ...notes]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .slice(0, 3);
}

function getLatestOilChange(oilChanges: OilChange[]) {
  return [...oilChanges].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))[0];
}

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
      borderColor: "rgba(255,255,255,0.06)",
      status: "Add oil log",
      subtitle: "Log your last oil change to predict service timing",
    };
  }

  if (rawRemaining <= 0) {
    return {
      borderColor: "#C4882A",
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
    borderColor: "rgba(255,255,255,0.06)",
    status: "You're good",
    subtitle: `Next oil change in ${formatKm(remaining)}${days ? ` - ~${days} days` : ""}`,
  };
}

function GroundGlow() {
  return (
    <Svg height={120} pointerEvents="none" style={{ bottom: 8, left: 0, position: "absolute", right: 0 }} viewBox="0 0 360 120" width="100%">
      <Defs>
        <RadialGradient cx="50%" cy="100%" id="groundGlow" rx="50%" ry="50%">
          <Stop offset="0%" stopColor="#e8d5b0" stopOpacity={0.07} />
          <Stop offset="70%" stopColor="#e8d5b0" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={180} cy={104} fill="url(#groundGlow)" rx={172} ry={58} />
    </Svg>
  );
}

function StatusCard({ filledSegments, state }: { filledSegments: number; state: ServiceState }) {
  return (
    <View style={{ backgroundColor: theme.colors.surface, borderColor: state.borderColor, borderRadius: 16, borderWidth: 1, gap: 8, paddingHorizontal: 16, paddingVertical: 15, ...theme.softShadow }}>
      <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 28, letterSpacing: 1.5, lineHeight: 30 }}>{state.status}</Text>
      <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 13, lineHeight: 18 }}>{state.subtitle}</Text>
      <View style={{ alignItems: "center", flexDirection: "row", gap: 10, marginTop: 4 }}>
        <View style={{ flex: 1, flexDirection: "row", gap: 3 }}>
          {Array.from({ length: 10 }).map((_, index) => (
            <View key={index} style={{ backgroundColor: index < filledSegments ? "#e8d5b0" : "rgba(255,255,255,0.08)", borderRadius: 2, flex: 1, height: 4 }} />
          ))}
        </View>
        <Text style={{ color: "#e8d5b0", fontFamily: theme.fonts.semibold, fontSize: 11 }}>{filledSegments}/10</Text>
      </View>
    </View>
  );
}

function Metric({
  efficiency,
  featured = false,
  label,
  showEfficiencyBar = false,
  sublabel,
  value,
}: {
  efficiency?: number;
  featured?: boolean;
  label: string;
  showEfficiencyBar?: boolean;
  sublabel?: string;
  value: string;
}) {
  const efficiencyFill = Math.max(0, Math.min(1, (efficiency ?? 0) / 60));

  return (
    <View style={{ backgroundColor: featured ? theme.colors.elevated : theme.colors.surface, borderColor: featured ? theme.colors.cardBorderStrong : theme.colors.cardBorder, borderRadius: 16, borderWidth: 1, flex: 1, height: 124, justifyContent: "space-between", padding: 12, ...theme.softShadow }}>
      <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 10, textAlign: "center", textTransform: "uppercase", letterSpacing: 1.0 }}>{label}</Text>
      <View style={{ gap: efficiency ? 5 : 0 }}>
        {sublabel && <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 9, textAlign: "center" }}>{sublabel}</Text>}
        <Text adjustsFontSizeToFit numberOfLines={1} style={{ color: theme.colors.text, fontFamily: "Inter_600SemiBold", fontSize: 16, letterSpacing: -0.5, textAlign: "center" }}>{value}</Text>
        {showEfficiencyBar && (
          <View style={{ gap: 4 }}>
            <View style={{ backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 2, height: 3, overflow: "hidden" }}>
              <View style={{ backgroundColor: "#e8d5b0", borderRadius: 2, height: 3, width: `${efficiencyFill * 100}%` }} />
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function QuickActions() {
  const actions = [
    { icon: "droplet" as const, label: "Log Fuel", params: { tab: "log", category: "fuel" } },
    { icon: "wrench" as const, label: "Log Service", params: { tab: "log", category: "oil" } },
    { icon: "receipt" as const, label: "Log Expense", params: { tab: "log", category: "expense" } },
    { icon: "note" as const, label: "Add Note", params: { tab: "note" } },
  ];

  return (
    <View style={{ flexDirection: "row", gap: 8 }}>
      {actions.map((action) => (
        <Pressable
          key={action.label}
          onPress={() => router.push({ pathname: "/add", params: action.params })}
          style={({ pressed }) => ({
            alignItems: "center",
            backgroundColor: "rgba(255,255,255,0.05)",
            borderColor: "rgba(255,255,255,0.06)",
            borderRadius: 14,
            borderWidth: 1,
            flex: 1,
            gap: 7,
            opacity: pressed ? 0.7 : 1,
            paddingHorizontal: 4,
            paddingVertical: 14,
            minHeight: 44,
            justifyContent: "center",
          })}
        >
          <ActionIcon name={action.icon} />
          <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: "rgba(255,255,255,0.65)", fontFamily: "Inter_400Regular", fontSize: 10, textAlign: "center", width: "100%" }}>{action.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function NextServiceCard({ days, progress, remainingKm }: { days: number; progress: number; remainingKm: number }) {
  return (
    <GlassCard style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between", padding: 16 }}>
      <View style={{ gap: 5 }}>
        <Text style={{ color: "#e8d5b0", fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 1.1, textTransform: "uppercase" }}>NEXT SERVICE</Text>
        <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 28, letterSpacing: -0.8 }}>{days ? `${days} days` : remainingKm > 0 ? "Pending" : "Due now"}</Text>
        <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: theme.fonts.light, fontSize: 12 }}>Oil Change - in {formatKm(remainingKm)}</Text>
      </View>
      <CountdownRing progress={progress} />
    </GlassCard>
  );
}

function CountdownRing({ progress }: { progress: number }) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));
  const percent = Math.round(clamped * 100);

  return (
    <View style={{ alignItems: "center", height: 58, justifyContent: "center", width: 58 }}>
      <Svg height={58} viewBox="0 0 58 58" width={58}>
        <Circle cx={29} cy={29} fill="none" r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth={3} />
        <Circle
          cx={29}
          cy={29}
          fill="none"
          r={radius}
          stroke="#e8d5b0"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - clamped)}
          strokeLinecap="round"
          strokeWidth={3}
          transform="rotate(-90 29 29)"
        />
      </Svg>
      <Text style={{ color: theme.colors.text, fontFamily: "Inter_600SemiBold", fontSize: 11, position: "absolute" }}>{percent}%</Text>
    </View>
  );
}

function RecentLogs({ entries }: { entries: Entry[] }) {
  return (
    <View>
      <Text style={{ color: "#e8d5b0", fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 1.1, marginBottom: 10, textTransform: "uppercase" }}>RECENT LOGS</Text>
      <GlassCard style={{ padding: 0 }}>
        {entries.length ? (
          entries.map((entry, index) => <RecentLogRow entry={entry} isLast={index === entries.length - 1} key={`${entry.type}-${entry.id}`} />)
        ) : (
          <View style={{ alignItems: "center", flexDirection: "row", gap: 10, justifyContent: "center", padding: 16 }}>
            <View style={{ alignItems: "center", backgroundColor: "rgba(232,213,176,0.10)", borderRadius: 8, height: 32, justifyContent: "center", width: 32 }}>
              <ActionIcon name="note" size={16} />
            </View>
            <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_400Regular", fontSize: 13 }}>No recent activity</Text>
          </View>
        )}
      </GlassCard>
    </View>
  );
}

function RecentLogRow({ entry, isLast }: { entry: Entry; isLast: boolean }) {
  let title = "Log Entry";
  let subtitle = formatShortDate(entry.date);
  let valueStr = "Log";
  let iconName: "droplet" | "wrench" | "receipt" | "note" = "note";

  if (entry.type === "fuel") {
    title = "Fuel Fill-up";
    subtitle = `${formatShortDate(entry.date)} - ${formatKm(entry.odometerKm)}`;
    valueStr = formatCurrency(entry.totalCost);
    iconName = "droplet";
  } else if (entry.type === "oil_change") {
    title = "Oil Service";
    subtitle = `${formatShortDate(entry.date)} - ${formatKm(entry.odometerKm)}`;
    valueStr = "Service";
    iconName = "wrench";
  } else if (entry.type === "expense") {
    title = entry.category;
    subtitle = `${formatShortDate(entry.date)} - ${formatKm(entry.odometerKm)}`;
    valueStr = formatCurrency(entry.amount);
    iconName = "receipt";
  } else if (entry.type === "note") {
    title = "Note";
    subtitle = entry.notes.slice(0, 24) + (entry.notes.length > 24 ? "..." : "");
    valueStr = entry.odometerKm ? formatKm(entry.odometerKm) : "Note";
    iconName = "note";
  }

  return (
    <View style={{ borderBottomColor: isLast ? "transparent" : "rgba(255,255,255,0.06)", borderBottomWidth: 1, flexDirection: "row", gap: 12, padding: 14 }}>
      <View style={{ alignItems: "center", backgroundColor: "rgba(232,213,176,0.10)", borderRadius: 8, height: 32, justifyContent: "center", width: 32 }}>
        <ActionIcon name={iconName} size={16} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ color: theme.colors.text, fontFamily: "Inter_400Regular", fontSize: 13 }}>{title}</Text>
        <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_400Regular", fontSize: 11 }}>{subtitle}</Text>
      </View>
      <Text style={{ color: "#e8d5b0", fontFamily: "Inter_600SemiBold", fontSize: 13 }}>{valueStr}</Text>
    </View>
  );
}

function ActionIcon({ name, size = 20 }: { name: "droplet" | "wrench" | "receipt" | "note"; size?: number }) {
  const stroke = "#e8d5b0";

  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      {name === "droplet" && <Path d="M12 3.5S6.5 9.4 6.5 14a5.5 5.5 0 0 0 11 0C17.5 9.4 12 3.5 12 3.5Z" fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} />}
      {name === "wrench" && <Path d="M14.5 5.5a4.8 4.8 0 0 0 5 5L10 20 5 15l9.5-9.5Z" fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} />}
      {name === "receipt" && <Path d="M7 3h10v18l-2-1.2-2 1.2-2-1.2-2 1.2-2-1.2V3Zm3 6h4m-4 4h4" fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} />}
      {name === "note" && <Path d="M6 4h12v11l-5 5H6V4Zm7 16v-5h5M9 8h6m-6 4h4" fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} />}
    </Svg>
  );
}

function getRecentFuelEfficiency(logs: FuelLog[]) {
  const validFuelFills = logs.filter((log) => log.type === "fuel" && log.odometerKm > 0 && log.litres > 0 && log.pricePerLitre > 0 && log.totalCost > 0);
  if (validFuelFills.length < 2) return { kmPerLitre: 0 };

  const sorted = [...validFuelFills].sort((a, b) => a.date.localeCompare(b.date) || a.odometerKm - b.odometerKm || a.id.localeCompare(b.id));
  const [previous, latest] = sorted.slice(-2);
  const distance = latest.odometerKm - previous.odometerKm;
  const kmPerLitre = distance > 0 ? distance / previous.litres : 0;

  return { kmPerLitre };
}
