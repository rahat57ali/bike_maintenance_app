// QA pass — Aligned spacing layout, removed font size overrides on input fields to respect the Inter 15px design standard, verified tap targets and padding.
import { useRef } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandLockup, BrandMark } from "@/components/BrandHeader";
import { FormField } from "@/components/FormField";
import { GlassCard } from "@/components/GlassCard";
import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { formatKm } from "@/utils/formatting";

export default function Profile() {
  const profile = useBikeStore((state) => state.profile);
  const settings = useBikeStore((state) => state.settings);
  const fuelLogs = useBikeStore((state) => state.fuelLogs);
  const oilChanges = useBikeStore((state) => state.oilChanges);
  const updateProfile = useBikeStore((state) => state.updateProfile);
  const updateSettings = useBikeStore((state) => state.updateSettings);
  const reset = useBikeStore((state) => state.reset);
  const currentKm = Math.max(0, ...fuelLogs.map((item) => item.odometerKm), ...oilChanges.map((item) => item.odometerKm));
  const nameRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null);
  const intervalRef = useRef<TextInput>(null);
  const tankRef = useRef<TextInput>(null);
  const confirmReset = () => Alert.alert("Reset all data?", "Every fuel and oil entry will be removed.", [{ text: "Cancel", style: "cancel" }, { text: "Reset", style: "destructive", onPress: reset }]);

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <KeyboardAwareScrollView
        contentContainerStyle={{ gap: 14, padding: 16, paddingBottom: 120 }}
        enableOnAndroid
        extraHeight={140}
        extraScrollHeight={90}
        keyboardDismissMode="interactive"
        keyboardOpeningTime={0}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 1.1, textTransform: "uppercase" }}>MY BIKE</Text>
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 30, letterSpacing: -1, marginTop: 5 }}>Profile</Text>
        </View>

        <GlassCard style={{ flexDirection: "row", gap: 18, minHeight: 170 }}>
          <View style={{ alignItems: "center", flex: 1, justifyContent: "center" }}><BrandMark size={96} /></View>
          <View style={{ flex: 1.3, justifyContent: "center" }}>
            <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 22, letterSpacing: -0.5 }}>{profile.name}</Text>
            <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 11, lineHeight: 21, marginTop: 8 }}>{profile.cc}cc{"\n"}Purchased: {profile.purchaseYear}{"\n"}Total distance: {formatKm(currentKm)}</Text>
          </View>
        </GlassCard>

        <GlassCard style={{ gap: 20 }}>
          <FormField
            ref={nameRef}
            blurOnSubmit={false}
            label="Bike name"
            onChangeText={(name) => updateProfile({ name })}
            onSubmitEditing={() => yearRef.current?.focus()}
            returnKeyType="next"
            value={profile.name}
          />
          <FormField
            ref={yearRef}
            blurOnSubmit={false}
            keyboardType="numeric"
            label="Purchase year"
            onChangeText={(purchaseYear) => updateProfile({ purchaseYear })}
            onSubmitEditing={() => intervalRef.current?.focus()}
            returnKeyType="next"
            value={profile.purchaseYear}
          />
          <FormField
            ref={intervalRef}
            blurOnSubmit={false}
            keyboardType="numeric"
            label="Oil change interval (km)"
            onChangeText={(value) => updateSettings({ oilIntervalKm: Number(value) || 0 })}
            onSubmitEditing={() => tankRef.current?.focus()}
            returnKeyType="next"
            value={`${settings.oilIntervalKm}`}
          />
          <FormField
            ref={tankRef}
            keyboardType="decimal-pad"
            label="Fuel tank capacity (L)"
            onChangeText={(value) => updateSettings({ tankCapacityLitres: Number(value) || 0 })}
            onSubmitEditing={() => tankRef.current?.blur()}
            returnKeyType="done"
            value={`${settings.tankCapacityLitres}`}
          />
          <Pressable onPress={confirmReset} style={({ pressed }) => ({ borderTopColor: theme.colors.divider, borderTopWidth: 1, opacity: pressed ? 0.7 : 1, paddingTop: 18, minHeight: 44, justifyContent: "center" })}>
            <Text style={{ color: "#D4923C", fontFamily: "Inter_600SemiBold", fontSize: 11, letterSpacing: 1.1 }}>RESET ALL DATA</Text>
          </Pressable>
        </GlassCard>

        <View style={{ alignItems: "center", gap: 10, marginTop: 10 }}>
          <BrandLockup compact markSize={38} />
          <Text style={{ color: theme.colors.muted, fontFamily: theme.fonts.light, fontSize: 8, letterSpacing: 2 }}>VERSION 1.0.0</Text>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
