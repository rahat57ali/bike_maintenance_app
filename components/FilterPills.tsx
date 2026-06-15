import { ScrollView, Text, View } from "react-native";

import { theme } from "@/constants/theme";

const filters = [
  { label: "Pakistan", colors: ["#FFFFFF", "#0A7B3E"] },
  { label: "Honda", colors: ["#D9262E", "#FFFFFF"] },
  { label: "Pridor", colors: ["#A5C53A", "#6654A4"] },
  { label: "100cc", colors: ["#8E8E93", "#FFFFFF"] },
];

export function FilterPills() {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingHorizontal: 18 }}>
      {filters.map((filter, index) => (
        <View key={filter.label} style={{ alignItems: "center", backgroundColor: index === 2 ? theme.colors.selected : "rgba(255,255,255,0.05)", borderColor: index === 2 ? theme.colors.selectedBorder : "transparent", borderRadius: theme.radii.pill, borderWidth: 1, flexDirection: "row", gap: 7, paddingHorizontal: 11, paddingVertical: 7 }}>
          <View style={{ borderRadius: 2, flexDirection: "row", height: 14, overflow: "hidden", width: 20 }}>
            <View style={{ backgroundColor: filter.colors[0], flex: 1 }} />
            <View style={{ backgroundColor: filter.colors[1], flex: 1 }} />
          </View>
          <Text style={{ color: index === 2 ? theme.colors.text : theme.colors.secondary, fontFamily: theme.fonts.regular, fontSize: 10 }}>{filter.label}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
