import { useEffect } from "react";
import { ActivityIndicator, AppState, Platform, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BebasNeue_400Regular, useFonts as useBebasFonts } from "@expo-google-fonts/bebas-neue";
import { Inter_300Light, Inter_400Regular, Inter_600SemiBold, useFonts as useInterFonts } from "@expo-google-fonts/inter";
import Constants from "expo-constants";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { getMaintenanceScore } from "@/utils/predictions";

const STORAGE_KEY = "farazio-moto-v2";

export default function RootLayout() {
  const [interLoaded] = useInterFonts({ Inter_300Light, Inter_400Regular, Inter_600SemiBold });
  const [bebasLoaded] = useBebasFonts({ BebasNeue_400Regular });
  const hydrated = useBikeStore((state) => state.hydrated);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((value) => {
      if (value) useBikeStore.setState(JSON.parse(value));
      useBikeStore.getState().setHydrated(true);
    });
    return useBikeStore.subscribe((state) => {
      if (state.hydrated) {
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
          profile: state.profile,
          settings: state.settings,
          fuelLogs: state.fuelLogs,
          oilChanges: state.oilChanges,
        }));
      }
    });
  }, []);

  useEffect(() => {
    const checkOil = async () => {
      const state = useBikeStore.getState();
      const current = Math.max(0, ...state.fuelLogs.map((item) => item.odometerKm), ...state.oilChanges.map((item) => item.odometerKm));
      const lastOil = Math.max(0, ...state.oilChanges.map((item) => item.odometerKm));
      if (getMaintenanceScore(lastOil, state.settings.oilIntervalKm, current) >= 10) return;
      if (Platform.OS === "android" && Constants.executionEnvironment === "storeClient") return;
      const Notifications = await import("expo-notifications");
      const permission = await Notifications.getPermissionsAsync();
      if (permission.granted) {
        await Notifications.scheduleNotificationAsync({
          content: { title: "Oil change due — Farazio Moto", body: "Schedule service soon." },
          trigger: null,
        });
      }
    };
    const subscription = AppState.addEventListener("change", (state) => state === "active" && checkOil());
    return () => subscription.remove();
  }, []);

  if (!interLoaded || !bebasLoaded || !hydrated) {
    return <View style={{ alignItems: "center", backgroundColor: theme.colors.background, flex: 1, justifyContent: "center" }}><ActivityIndicator color={theme.colors.accent} /></View>;
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ animation: "fade", contentStyle: { backgroundColor: theme.colors.background }, headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="scanner" options={{ presentation: "fullScreenModal" }} />
      </Stack>
    </>
  );
}
