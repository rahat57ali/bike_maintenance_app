import { Alert, Pressable, Text, View } from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { Entry } from "@/store/types";
import { formatCurrency, formatKm, formatShortDate } from "@/utils/formatting";

export function EntryRow({ entry }: { entry: Entry }) {
  const deleteEntry = useBikeStore((state) => state.deleteEntry);
  const remove = () =>
    Alert.alert("Delete entry?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteEntry(entry.type, entry.id) },
    ]);

  return (
    <Pressable onLongPress={remove} style={({ pressed }) => ({ opacity: pressed ? 0.86 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] })}>
      <GlassCard style={{ alignItems: "center", flexDirection: "row", gap: 12, marginBottom: 10, padding: 14 }}>
        <View style={{ alignItems: "center", backgroundColor: theme.colors.elevated, borderColor: theme.colors.cardBorder, borderRadius: 16, borderWidth: 1, height: 34, justifyContent: "center", width: 34 }}>
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 11 }}>{entry.type === "fuel" ? "F" : "O"}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 20, letterSpacing: 1 }}>{formatKm(entry.odometerKm)}</Text>
          <Text numberOfLines={1} style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 10 }}>
            {entry.type === "fuel"
              ? `${formatCurrency(entry.pricePerLitre)}/L · ${entry.litres}L · ${formatCurrency(entry.totalCost)}`
              : entry.oilBrand || "Oil change"}
          </Text>
        </View>
        <Text style={{ color: theme.colors.muted, fontFamily: theme.fonts.light, fontSize: 10 }}>{formatShortDate(entry.loggedAt)}</Text>
      </GlassCard>
    </Pressable>
  );
}
