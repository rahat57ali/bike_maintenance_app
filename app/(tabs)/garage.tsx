// QA pass — Aligned spacing layout, removed font size overrides on input fields to respect the Inter 15px design standard, verified tap targets and padding.
import { useRef } from "react";
import { Alert, GestureResponderEvent, Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandLockup } from "@/components/BrandHeader";
import { FormField } from "@/components/FormField";
import { GlassCard } from "@/components/GlassCard";
import { bikeCatalog, bikeCompanies, BikeColor, BikeCompany, BikeModel, colorHexMap } from "@/constants/bikeCatalog";
import { getAvailableBikeColors, getBikeImage } from "@/constants/bikeImageMap";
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
  const yearRef = useRef<TextInput>(null);
  const intervalRef = useRef<TextInput>(null);
  const tankRef = useRef<TextInput>(null);
  const selectedCompany = profile.company || "Atlas Honda";
  const selectedModels = bikeCatalog[selectedCompany]
    .map((model) => ({ ...model, availableColors: getAvailableBikeColors(selectedCompany, model.model, model.colors) }))
    .filter((model) => model.availableColors.length > 0);
  const bikeImage = getBikeImage(profile.company, profile.model, profile.color);
  const confirmReset = () => Alert.alert("Reset all data?", "Every fuel and oil entry will be removed.", [{ text: "Cancel", style: "cancel" }, { text: "Reset", style: "destructive", onPress: reset }]);

  const selectCompany = (company: BikeCompany) => {
    updateProfile({ company });
  };

  const selectModel = (model: BikeModel, color: BikeColor) => {
    updateProfile({
      company: selectedCompany,
      color,
      model: model.model,
      name: model.model,
      cc: getModelCc(model.model, profile.cc),
    });
    updateSettings({
      reserveTankLitres: model.reserveTankLitres,
      tankCapacityLitres: model.tankCapacityLitres,
    });
  };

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
          <View style={{ alignItems: "center", flex: 1, justifyContent: "center", overflow: "hidden" }}>
            <Image resizeMode="contain" source={bikeImage} style={{ height: 118, width: "125%" }} />
          </View>
          <View style={{ flex: 1.3, justifyContent: "center" }}>
            <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 22, letterSpacing: -0.5 }}>{profile.name}</Text>
            <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 11, lineHeight: 21, marginTop: 8 }}>{profile.cc}cc{"\n"}Purchased: {profile.purchaseYear}{"\n"}Total distance: {formatKm(currentKm)}</Text>
          </View>
        </GlassCard>

        <GlassCard style={{ gap: 20 }}>
          <View style={{ gap: 10 }}>
            <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 11, fontWeight: "700", letterSpacing: 1.1, textTransform: "uppercase" }}>Company</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {bikeCompanies.map((company) => {
                const selected = selectedCompany === company;
                return (
                  <Pressable
                    key={company}
                    onPress={() => selectCompany(company)}
                    style={({ pressed }) => ({
                      backgroundColor: selected ? "#e8d5b0" : theme.colors.surface,
                      borderColor: selected ? "transparent" : theme.colors.cardBorder,
                      borderRadius: theme.radii.pill,
                      borderWidth: 1,
                      opacity: pressed ? 0.7 : 1,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                    })}
                  >
                    <Text style={{ color: selected ? "#111111" : theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 12 }}>{company}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={{ gap: 10 }}>
            <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 11, fontWeight: "700", letterSpacing: 1.1, textTransform: "uppercase" }}>Model</Text>
            {selectedModels.map((model) => {
              const selected = profile.company === selectedCompany && profile.model === model.model;
              const selectedColor = selected && model.availableColors.includes(profile.color as BikeColor) ? (profile.color as BikeColor) : model.availableColors[0];
              return (
                <Pressable
                  key={model.model}
                  onPress={() => selectModel(model, selectedColor)}
                  style={({ pressed }) => ({
                    backgroundColor: "#181818",
                    borderColor: selected ? "#e8d5b0" : "rgba(255,255,255,0.06)",
                    borderRadius: 14,
                    borderWidth: 1,
                    gap: 9,
                    opacity: pressed ? 0.78 : 1,
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                  })}
                >
                  <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                    <Text style={{ color: theme.colors.text, flex: 1, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>{model.model}</Text>
                    <View style={{ flexDirection: "row", gap: 7 }}>
                      {model.availableColors.map((color) => (
                        <Pressable
                          key={color}
                          hitSlop={8}
                          onPress={(event: GestureResponderEvent) => {
                            event.stopPropagation();
                            selectModel(model, color);
                          }}
                          style={{
                            backgroundColor: colorHexMap[color],
                            borderColor: color.includes("Black") ? "rgba(255,255,255,0.7)" : selectedColor === color && selected ? "#e8d5b0" : "transparent",
                            borderRadius: 6,
                            borderWidth: color.includes("Black") || (selectedColor === color && selected) ? 1 : 0,
                            height: 12,
                            width: 12,
                          }}
                        />
                      ))}
                    </View>
                  </View>
                  <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_400Regular", fontSize: 12 }}>
                    {model.tankCapacityLitres.toFixed(1)} L total · {model.reserveTankLitres.toFixed(1)} L reserve
                  </Text>
                </Pressable>
              );
            })}
          </View>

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

function getModelCc(model: string, fallback: number) {
  const match = model.match(/(\d{2,3})/);
  return match ? Number(match[1]) : fallback;
}
