import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EntryRow } from "@/components/EntryRow";
import { GlassCard } from "@/components/GlassCard";
import { PriceTrendChart } from "@/components/PriceTrendChart";
import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { Entry } from "@/store/types";
import { monthYear } from "@/utils/formatting";

const filters = ["all", "fuel", "oil"] as const;

export default function History() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const fuelLogs = useBikeStore((state) => state.fuelLogs);
  const oilChanges = useBikeStore((state) => state.oilChanges);
  const groups = useMemo(() => {
    const entries: Entry[] = [
      ...fuelLogs.map((item) => ({ ...item, type: "fuel" as const })),
      ...oilChanges.map((item) => ({ ...item, type: "oil" as const })),
    ]
      .filter((item) => filter === "all" || item.type === filter)
      .sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime());
    return entries.reduce<Record<string, Entry[]>>((result, entry) => {
      const month = monthYear(entry.loggedAt);
      result[month] = [...(result[month] ?? []), entry];
      return result;
    }, {});
  }, [filter, fuelLogs, oilChanges]);

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <ScrollView contentContainerStyle={{ gap: 20, padding: theme.layout.screenPadding, paddingBottom: theme.layout.dockAlertClearance }} showsVerticalScrollIndicator={false}>
        <View>
          <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.regular, fontSize: 10, letterSpacing: 2 }}>SERVICE LOG</Text>
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 30, letterSpacing: -1, marginTop: 5 }}>History</Text>
        </View>

        <View style={{ flexDirection: "row", gap: 8 }}>
          {filters.map((item) => (
            <Pressable key={item} onPress={() => setFilter(item)} style={({ pressed }) => ({ backgroundColor: filter === item ? theme.colors.chrome : pressed ? theme.colors.elevated : theme.colors.surface, borderColor: filter === item ? "transparent" : theme.colors.cardBorder, borderRadius: theme.radii.pill, borderWidth: 1, opacity: pressed ? 0.84 : 1, paddingHorizontal: 15, paddingVertical: 9 })}>
              <Text style={{ color: filter === item ? "#000" : theme.colors.secondary, fontFamily: filter === item ? theme.fonts.semibold : theme.fonts.regular, fontSize: 11 }}>{item.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>

        <GlassCard><PriceTrendChart logs={fuelLogs} /></GlassCard>

        {Object.entries(groups).map(([month, entries]) => (
          <View key={month}>
            <Text style={{ color: theme.colors.muted, fontFamily: theme.fonts.regular, fontSize: 9, letterSpacing: 3, marginBottom: 10 }}>{month}</Text>
            {entries.map((entry) => <EntryRow entry={entry} key={`${entry.type}-${entry.id}`} />)}
          </View>
        ))}

        {!Object.keys(groups).length && (
          <GlassCard style={{ gap: 8, padding: 18 }}>
            <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 16 }}>No entries yet</Text>
            <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 12 }}>Fuel fills and oil changes will appear here after you save them.</Text>
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
