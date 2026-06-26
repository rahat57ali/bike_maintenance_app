import { useMemo, useRef, useState } from "react";
import { Alert, GestureResponderEvent, Image, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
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

type SelectableBikeModel = BikeModel & { availableColors: BikeColor[] };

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
  const [selectorVisible, setSelectorVisible] = useState(false);
  const [selectorStep, setSelectorStep] = useState<1 | 2>(1);
  const [modalCompany, setModalCompany] = useState<BikeCompany | undefined>(profile.company);
  const [modalModel, setModalModel] = useState<SelectableBikeModel | undefined>();
  const [modalColor, setModalColor] = useState<BikeColor | undefined>(profile.color);
  const selectedCompany = profile.company || "Atlas Honda";
  const selectedBikeModel = bikeCatalog[selectedCompany].find((model) => model.model === profile.model);
  const selectedColor = profile.color as BikeColor | undefined;
  const selectedBikeLabel = profile.company && profile.model ? `${profile.company} - ${profile.model}` : "Choose your bike";
  const bikeImage = getBikeImage(profile.company, profile.model, profile.color);
  const modalModels = useMemo<SelectableBikeModel[]>(() => {
    if (!modalCompany) return [];
    return getSelectableModels(modalCompany);
  }, [modalCompany]);
  const confirmReset = () => Alert.alert("Reset all data?", "Every fuel and oil entry will be removed.", [{ text: "Cancel", style: "cancel" }, { text: "Reset", style: "destructive", onPress: reset }]);

  const openBikeSelector = () => {
    setModalCompany(profile.company);
    setModalModel(undefined);
    setModalColor(profile.color);
    setSelectorStep(1);
    setSelectorVisible(true);
  };

  const closeBikeSelector = () => {
    setSelectorVisible(false);
  };

  const handleSelectorBack = () => {
    if (selectorStep === 2) {
      setSelectorStep(1);
      return;
    }
    closeBikeSelector();
  };

  const selectModalCompany = (company: BikeCompany) => {
    setModalCompany(company);
    setModalModel(undefined);
    setModalColor(undefined);
    setSelectorStep(2);
  };

  const selectModalModel = (model: SelectableBikeModel) => {
    const existingColor = modalModel?.model === model.model && modalColor && model.availableColors.includes(modalColor) ? modalColor : undefined;
    setModalModel(model);
    setModalColor(existingColor || model.availableColors[0]);
  };

  const saveBikeSelection = () => {
    if (!modalCompany || !modalModel || !modalColor) return;
    updateProfile({
      cc: getModelCc(modalModel.model, profile.cc),
      color: modalColor,
      company: modalCompany,
      model: modalModel.model,
      name: modalModel.model,
    });
    updateSettings({
      reserveTankLitres: modalModel.reserveTankLitres,
      tankCapacityLitres: modalModel.tankCapacityLitres,
    });
    closeBikeSelector();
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
            <Text style={{ color: "#e8d5b0", fontFamily: "Inter_600SemiBold", fontSize: 11, fontWeight: "700", letterSpacing: 1.1, textTransform: "uppercase" }}>Your bike</Text>
            <Pressable
              onPress={openBikeSelector}
              style={({ pressed }) => ({
                alignItems: "center",
                backgroundColor: "#181818",
                borderColor: "rgba(255,255,255,0.08)",
                borderRadius: 16,
                borderWidth: 1,
                flexDirection: "row",
                gap: 14,
                minHeight: 96,
                opacity: pressed ? 0.78 : 1,
                overflow: "hidden",
                paddingHorizontal: 16,
                paddingVertical: 14,
              })}
            >
              <View style={{ alignItems: "center", backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 12, height: 64, justifyContent: "center", overflow: "hidden", width: 86 }}>
                <Image resizeMode="contain" source={bikeImage} style={{ height: 58, width: 104 }} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.colors.text, fontFamily: "Inter_600SemiBold", fontSize: 15 }}>{selectedBikeLabel}</Text>
                <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 5 }}>
                  {selectedBikeModel ? `${selectedBikeModel.tankCapacityLitres.toFixed(1)} L total - ${selectedBikeModel.reserveTankLitres.toFixed(1)} L reserve` : "Tap to select company, model and color"}
                </Text>
              </View>
              {selectedColor ? (
                <View style={{ backgroundColor: colorHexMap[selectedColor], borderColor: selectedColor.includes("Black") ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.18)", borderRadius: 7, borderWidth: 1, height: 14, width: 14 }} />
              ) : null}
              <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 22 }}>{">"}</Text>
            </Pressable>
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
          <Pressable onPress={confirmReset} style={({ pressed }) => ({ borderTopColor: theme.colors.divider, borderTopWidth: 1, justifyContent: "center", minHeight: 44, opacity: pressed ? 0.7 : 1, paddingTop: 18 })}>
            <Text style={{ color: "#D4923C", fontFamily: "Inter_600SemiBold", fontSize: 11, letterSpacing: 1.1 }}>RESET ALL DATA</Text>
          </Pressable>
        </GlassCard>

        <View style={{ alignItems: "center", gap: 10, marginTop: 10 }}>
          <BrandLockup compact markSize={38} />
          <Text style={{ color: theme.colors.muted, fontFamily: theme.fonts.light, fontSize: 8, letterSpacing: 2 }}>VERSION 1.0.0</Text>
        </View>
      </KeyboardAwareScrollView>

      <Modal animationType="slide" onRequestClose={handleSelectorBack} presentationStyle="fullScreen" visible={selectorVisible}>
        <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
          <View style={{ alignItems: "center", borderBottomColor: "rgba(255,255,255,0.08)", borderBottomWidth: 1, flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14 }}>
            <Pressable hitSlop={10} onPress={handleSelectorBack} style={{ minWidth: 58 }}>
              <Text style={{ color: "#e8d5b0", fontFamily: "Inter_600SemiBold", fontSize: 12, letterSpacing: 1 }}>{selectorStep === 2 ? "BACK" : "CLOSE"}</Text>
            </Pressable>
            <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 24, letterSpacing: -0.4 }}>{selectorStep === 1 ? "Select Brand" : modalCompany}</Text>
            <View style={{ minWidth: 58 }} />
          </View>

          {selectorStep === 1 ? (
            <ScrollView contentContainerStyle={{ gap: 12, padding: 20, paddingBottom: 34 }} showsVerticalScrollIndicator={false}>
              {bikeCompanies.map((company) => {
                const companyModels = getSelectableModels(company);
                return (
                  <Pressable
                    key={company}
                    onPress={() => selectModalCompany(company)}
                    style={({ pressed }) => ({
                      backgroundColor: "#181818",
                      borderColor: company === profile.company ? "#e8d5b0" : "rgba(255,255,255,0.08)",
                      borderRadius: 18,
                      borderWidth: 1,
                      gap: 14,
                      opacity: pressed ? 0.78 : 1,
                      overflow: "hidden",
                      padding: 18,
                    })}
                  >
                    <View style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between" }}>
                      <View>
                        <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 24, letterSpacing: -0.4 }}>{company}</Text>
                        <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 4 }}>{companyModels.length} models available</Text>
                      </View>
                      <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 22 }}>{">"}</Text>
                    </View>
                    <View style={{ flexDirection: "row", gap: 8, opacity: 0.42 }}>
                      {companyModels.slice(0, 4).map((model) => (
                        <View key={model.model} style={{ alignItems: "center", backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 12, flex: 1, height: 52, justifyContent: "center", overflow: "hidden" }}>
                          <Image resizeMode="contain" source={getBikeImage(company, model.model, model.availableColors[0])} style={{ height: 48, width: 96 }} />
                        </View>
                      ))}
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : (
            <>
              <ScrollView contentContainerStyle={{ gap: 12, padding: 20, paddingBottom: 112 }} showsVerticalScrollIndicator={false}>
                {modalModels.map((model) => {
                  const modelSelected = modalModel?.model === model.model;
                  const activeColor = modelSelected ? modalColor : undefined;
                  return (
                    <Pressable
                      key={model.model}
                      onPress={() => selectModalModel(model)}
                      style={({ pressed }) => ({
                        backgroundColor: modelSelected ? "rgba(232,213,176,0.08)" : "#181818",
                        borderColor: modelSelected ? "#e8d5b0" : "rgba(255,255,255,0.08)",
                        borderRadius: 16,
                        borderWidth: 1,
                        opacity: pressed ? 0.78 : 1,
                        padding: 14,
                      })}
                    >
                      <View style={{ alignItems: "center", flexDirection: "row", gap: 14 }}>
                        <View style={{ alignItems: "center", backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 12, height: 72, justifyContent: "center", overflow: "hidden", width: 100 }}>
                          <Image resizeMode="contain" source={getBikeImage(modalCompany, model.model, activeColor || model.availableColors[0])} style={{ height: 66, width: 120 }} />
                        </View>
                        <View style={{ flex: 1, gap: 8 }}>
                          <View style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                            <Text style={{ color: theme.colors.text, flex: 1, fontFamily: "Inter_600SemiBold", fontSize: 15 }}>{model.model}</Text>
                            {modelSelected && modalColor ? <Text style={{ color: "#e8d5b0", fontFamily: "Inter_600SemiBold", fontSize: 11, letterSpacing: 0.8 }}>SELECTED</Text> : null}
                          </View>
                          <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_400Regular", fontSize: 12 }}>{model.tankCapacityLitres.toFixed(1)} L total - {model.reserveTankLitres.toFixed(1)} L reserve</Text>
                          <View style={{ flexDirection: "row", gap: 8 }}>
                            {model.availableColors.map((color) => (
                              <Pressable
                                key={color}
                                hitSlop={8}
                                onPress={(event: GestureResponderEvent) => {
                                  event.stopPropagation();
                                  setModalModel(model);
                                  setModalColor(color);
                                }}
                                style={{
                                  alignItems: "center",
                                  borderColor: modelSelected && modalColor === color ? "#e8d5b0" : "transparent",
                                  borderRadius: 12,
                                  borderWidth: 2,
                                  height: 24,
                                  justifyContent: "center",
                                  width: 24,
                                }}
                              >
                                <View style={{ backgroundColor: colorHexMap[color], borderColor: color.includes("Black") ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.16)", borderRadius: 7, borderWidth: 1, height: 14, width: 14 }} />
                              </Pressable>
                            ))}
                          </View>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <View style={{ backgroundColor: theme.colors.background, borderTopColor: "rgba(255,255,255,0.08)", borderTopWidth: 1, bottom: 0, left: 0, padding: 20, position: "absolute", right: 0 }}>
                <Pressable
                  disabled={!modalCompany || !modalModel || !modalColor}
                  onPress={saveBikeSelection}
                  style={({ pressed }) => ({
                    alignItems: "center",
                    backgroundColor: "#e8d5b0",
                    borderRadius: 14,
                    height: 52,
                    justifyContent: "center",
                    opacity: !modalCompany || !modalModel || !modalColor ? 0.32 : pressed ? 0.78 : 1,
                  })}
                >
                  <Text style={{ color: "#111111", fontFamily: "Inter_700Bold", fontSize: 15, letterSpacing: 0.4 }}>SAVE BIKE</Text>
                </Pressable>
              </View>
            </>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function getSelectableModels(company: BikeCompany): SelectableBikeModel[] {
  return bikeCatalog[company]
    .map((model) => ({ ...model, availableColors: getAvailableBikeColors(company, model.model, model.colors) }))
    .filter((model) => model.availableColors.length > 0);
}

function getModelCc(model: string, fallback: number) {
  const match = model.match(/(\d{2,3})/);
  return match ? Number(match[1]) : fallback;
}
