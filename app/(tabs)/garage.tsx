import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandLockup, BrandMark } from "@/components/BrandHeader";
import { FormField } from "@/components/FormField";
import { GlassCard } from "@/components/GlassCard";
import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { formatKm } from "@/utils/formatting";

export default function Garage() {
  const profile = useBikeStore((state) => state.profile);
  const settings = useBikeStore((state) => state.settings);
  const fuelLogs = useBikeStore((state) => state.fuelLogs);
  const oilChanges = useBikeStore((state) => state.oilChanges);
  const updateProfile = useBikeStore((state) => state.updateProfile);
  const updateSettings = useBikeStore((state) => state.updateSettings);
  const reset = useBikeStore((state) => state.reset);
  const currentKm = Math.max(0, ...fuelLogs.map((item) => item.odometerKm), ...oilChanges.map((item) => item.odometerKm));
  const confirmReset = () => Alert.alert("Reset all data?", "Every fuel and oil entry will be removed.", [{ text: "Cancel", style: "cancel" }, { text: "Reset", style: "destructive", onPress: reset }]);

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <ScrollView contentContainerStyle={{ gap: 18, padding: 18, paddingBottom: 100 }}>
        <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 32, letterSpacing: 4 }}>MY GARAGE</Text>
        <GlassCard style={{ flexDirection: "row", gap: 20, minHeight: 178 }}>
          <View style={{ alignItems: "center", flex: 1, justifyContent: "center" }}><BrandMark size={105} /></View>
          <View style={{ flex: 1.2, justifyContent: "center" }}>
            <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 27, letterSpacing: 1 }}>{profile.name}</Text>
            <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 11, lineHeight: 21 }}>{profile.cc}cc{"\n"}Purchased: {profile.purchaseYear}{"\n"}Total distance: {formatKm(currentKm)}</Text>
          </View>
        </GlassCard>
        <GlassCard style={{ gap: 22 }}>
          <FormField label="Bike name" onChangeText={(name) => updateProfile({ name })} value={profile.name} style={{ fontSize: 18 }} />
          <FormField label="Purchase year" keyboardType="numeric" onChangeText={(purchaseYear) => updateProfile({ purchaseYear })} value={profile.purchaseYear} style={{ fontSize: 18 }} />
          <FormField label="Oil change interval (km)" keyboardType="numeric" onChangeText={(value) => updateSettings({ oilIntervalKm: Number(value) || 0 })} value={`${settings.oilIntervalKm}`} style={{ fontSize: 18 }} />
          <FormField label="Fuel tank capacity (L)" keyboardType="decimal-pad" onChangeText={(value) => updateSettings({ tankCapacityLitres: Number(value) || 0 })} value={`${settings.tankCapacityLitres}`} style={{ fontSize: 18 }} />
          <Pressable onPress={confirmReset} style={{ borderTopColor: theme.colors.divider, borderTopWidth: 0.5, paddingTop: 18 }}>
            <Text style={{ color: theme.colors.alert, fontFamily: theme.fonts.regular, fontSize: 10, letterSpacing: 2 }}>RESET ALL DATA</Text>
          </Pressable>
        </GlassCard>
        <View style={{ alignItems: "center", gap: 10, marginTop: 14 }}>
          <BrandLockup compact markSize={38} />
          <Text style={{ color: theme.colors.muted, fontFamily: theme.fonts.light, fontSize: 8, letterSpacing: 2 }}>VERSION 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
