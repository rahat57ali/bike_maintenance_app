import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BebasNeue_400Regular, useFonts as useBebasFonts } from "@expo-google-fonts/bebas-neue";
import { Inter_300Light, Inter_400Regular, Inter_600SemiBold, useFonts as useInterFonts } from "@expo-google-fonts/inter";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { STORAGE_KEY } from "@/constants/storage";
import { theme } from "@/constants/theme";
import { normalizeStoredState, useBikeStore } from "@/store/bikeStore";

export default function RootLayout() {
  const [interLoaded] = useInterFonts({ Inter_300Light, Inter_400Regular, Inter_600SemiBold });
  const [bebasLoaded] = useBebasFonts({ BebasNeue_400Regular });
  const hydrated = useBikeStore((state) => state.hydrated);

  useEffect(() => {
    let unsubscribe: undefined | (() => void);
    AsyncStorage.getItem(STORAGE_KEY).then((value) => {
      if (value) {
        const parsed = JSON.parse(value);
        useBikeStore.setState({
          ...normalizeStoredState(parsed),
        });
      }
      useBikeStore.getState().setHydrated(true);
      unsubscribe = useBikeStore.subscribe((state) => {
        if (!state.hydrated) return;
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
          profile: state.profile,
          settings: state.settings,
          fuelLogs: state.fuelLogs,
          oilChanges: state.oilChanges,
          expenses: state.expenses,
          notes: state.notes,
        }));
      });
    });
    return () => unsubscribe?.();
  }, []);

  if (!interLoaded || !bebasLoaded || !hydrated) {
    return <View style={{ alignItems: "center", backgroundColor: theme.colors.background, flex: 1, justifyContent: "center" }}><ActivityIndicator color={theme.colors.text} /></View>;
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ animation: "fade", contentStyle: { backgroundColor: theme.colors.background }, headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="edit-entry" />
        <Stack.Screen name="scanner" options={{ presentation: "fullScreenModal" }} />
      </Stack>
    </>
  );
}
