// QA pass — Extended history entries to display and filter expenses and notes, updated horizontal screen padding to 16px, and verified touch feedback.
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

const filters = ["all", "fuel", "oil", "expense", "note"] as const;

export default function History() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const fuelLogs = useBikeStore((state) => state.fuelLogs);
  const oilChanges = useBikeStore((state) => state.oilChanges);
  const expenses = useBikeStore((state) => state.expenses) || [];
  const notes = useBikeStore((state) => state.notes) || [];

  const groups = useMemo(() => {
    const entries: Entry[] = [
      ...fuelLogs.map((item) => ({ ...item, type: "fuel" as const })),
      ...oilChanges.map((item) => ({ ...item, type: "oil" as const })),
      ...expenses.map((item) => ({ ...item, type: "expense" as const })),
      ...notes.map((item) => ({ ...item, type: "note" as const })),
    ]
      .filter((item) => filter === "all" || item.type === filter)
      .sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime());
    return entries.reduce<Record<string, Entry[]>>((result, entry) => {
      const month = monthYear(entry.loggedAt);
      result[month] = [...(result[month] ?? []), entry];
      return result;
    }, {});
  }, [filter, fuelLogs, oilChanges, expenses, notes]);

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <ScrollView contentContainerStyle={{ gap: 14, padding: 16, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View>
          <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 1.1, textTransform: "uppercase" }}>SERVICE LOG</Text>
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 30, letterSpacing: -1, marginTop: 5 }}>History</Text>
        </View>

        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
          {filters.map((item) => (
            <Pressable key={item} onPress={() => setFilter(item)} style={({ pressed }) => ({ backgroundColor: filter === item ? theme.colors.chrome : pressed ? theme.colors.elevated : theme.colors.surface, borderColor: filter === item ? "transparent" : theme.colors.cardBorder, borderRadius: theme.radii.pill, borderWidth: 1, opacity: pressed ? 0.7 : 1, paddingHorizontal: 12, paddingVertical: 8, minHeight: 38, justifyContent: "center", marginBottom: 4 })}>
              <Text style={{ color: filter === item ? "#000" : theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 11 }}>{item.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>

        {fuelLogs.length > 0 && (
          <GlassCard><PriceTrendChart logs={fuelLogs} /></GlassCard>
        )}

        {Object.entries(groups).map(([month, entries]) => (
          <View key={month}>
            <Text style={{ color: theme.colors.muted, fontFamily: "Inter_600SemiBold", fontSize: 9, letterSpacing: 2, marginBottom: 10, textTransform: "uppercase" }}>{month}</Text>
            {entries.map((entry) => <EntryRow entry={entry} key={`${entry.type}-${entry.id}`} />)}
          </View>
        ))}

        {!Object.keys(groups).length && (
          <GlassCard style={{ gap: 8, padding: 18 }}>
            <Text style={{ color: theme.colors.text, fontFamily: "Inter_600SemiBold", fontSize: 16 }}>No entries yet</Text>
            <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_400Regular", fontSize: 12 }}>Logs matching the selected filter will appear here after you save them.</Text>
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
