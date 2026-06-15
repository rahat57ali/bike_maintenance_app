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

export default function History() {
  const [filter, setFilter] = useState<"all" | "fuel" | "oil">("all");
  const fuelLogs = useBikeStore((state) => state.fuelLogs);
  const oilChanges = useBikeStore((state) => state.oilChanges);
  const groups = useMemo(() => {
    const entries: Entry[] = [
      ...fuelLogs.map((item) => ({ ...item, type: "fuel" as const })),
      ...oilChanges.map((item) => ({ ...item, type: "oil" as const })),
    ].filter((item) => filter === "all" || item.type === filter).sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime());
    return entries.reduce<Record<string, Entry[]>>((result, entry) => {
      const month = monthYear(entry.loggedAt);
      result[month] = [...(result[month] ?? []), entry];
      return result;
    }, {});
  }, [filter, fuelLogs, oilChanges]);

  const rotateFilter = () => setFilter((value) => value === "all" ? "fuel" : value === "fuel" ? "oil" : "all");

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <ScrollView contentContainerStyle={{ gap: 18, padding: 18, paddingBottom: 100 }}>
        <View style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 32, letterSpacing: 4 }}>HISTORY</Text>
          <Pressable onPress={rotateFilter} style={{ backgroundColor: theme.colors.selected, borderColor: theme.colors.selectedBorder, borderRadius: theme.radii.pill, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8 }}><Text style={{ color: theme.colors.text, fontFamily: theme.fonts.regular, fontSize: 9, letterSpacing: 2 }}>FILTER: {filter.toUpperCase()} ▾</Text></Pressable>
        </View>
        <GlassCard><PriceTrendChart logs={fuelLogs} /></GlassCard>
        {Object.entries(groups).map(([month, entries]) => (
          <View key={month}>
            <Text style={{ color: theme.colors.muted, fontFamily: theme.fonts.regular, fontSize: 9, letterSpacing: 3, marginBottom: 10 }}>{month}</Text>
            {entries.map((entry) => <EntryRow entry={entry} key={`${entry.type}-${entry.id}`} />)}
          </View>
        ))}
        {!Object.keys(groups).length && <Text style={{ color: theme.colors.muted, fontFamily: theme.fonts.light, paddingVertical: 50, textAlign: "center" }}>No entries in this view.</Text>}
        <Text style={{ color: theme.colors.muted, fontFamily: theme.fonts.light, fontSize: 9, textAlign: "center" }}>Long press an entry to delete it</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
