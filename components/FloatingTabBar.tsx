import { Pressable, Text, View } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";

import { theme } from "@/constants/theme";

const labels: Record<string, string> = {
  index: "Garage",
  history: "History",
  add: "Add",
  garage: "Profile",
};

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <View style={{ backgroundColor: theme.colors.elevated, borderRadius: theme.radii.pill, bottom: 24, flexDirection: "row", left: 24, padding: 6, position: "absolute", right: 24, ...theme.shadow }}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        return (
          <Pressable key={route.key} onPress={() => navigation.navigate(route.name)} style={{ alignItems: "center", backgroundColor: focused ? "#E5E5EA" : "transparent", borderRadius: theme.radii.pill, flex: 1, paddingHorizontal: 7, paddingVertical: 10 }}>
            <Text style={{ color: focused ? "#000000" : theme.colors.secondary, fontFamily: focused ? theme.fonts.semibold : theme.fonts.regular, fontSize: 10 }}>
              {labels[route.name] ?? route.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
