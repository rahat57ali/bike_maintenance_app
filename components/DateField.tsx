import { Pressable, Text, View } from "react-native";

import { formatDisplayDate } from "@/utils/formatting";

export function DateField({ date, labelGap = 8, onPress }: { date: string; labelGap?: number; onPress: () => void }) {
  return (
    <View style={{ gap: labelGap }}>
      <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 11, fontWeight: "700", letterSpacing: 1.1, textTransform: "uppercase" }}>DATE</Text>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({
          backgroundColor: "#1A1A1A",
          borderColor: pressed ? "rgba(232,213,176,0.4)" : "rgba(255,255,255,0.08)",
          borderRadius: 12,
          borderWidth: 1,
          justifyContent: "center",
          minHeight: 48,
          opacity: pressed ? 0.82 : 1,
          paddingHorizontal: 16,
        })}
      >
        <Text style={{ color: "#FFFFFF", fontFamily: "Inter_400Regular", fontSize: 15 }}>{formatDisplayDate(date)}</Text>
      </Pressable>
    </View>
  );
}
