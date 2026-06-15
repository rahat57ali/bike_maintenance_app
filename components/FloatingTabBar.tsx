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
    <View style={{ backgroundColor: "rgba(25,31,29,0.96)", borderColor: "rgba(255,255,255,0.12)", borderRadius: 20, borderWidth: 0.5, bottom: 18, flexDirection: "row", left: 30, padding: 5, position: "absolute", right: 30, ...theme.shadow }}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        return (
          <Pressable key={route.key} onPress={() => navigation.navigate(route.name)} style={{ alignItems: "center", backgroundColor: focused ? "rgba(255,255,255,0.9)" : "transparent", borderRadius: 15, flex: 1, paddingHorizontal: 7, paddingVertical: 10 }}>
            <Text style={{ color: focused ? "#111513" : theme.colors.text, fontFamily: focused ? theme.fonts.semibold : theme.fonts.regular, fontSize: 10 }}>
              {labels[route.name] ?? route.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
