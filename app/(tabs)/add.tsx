import { useEffect, useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

import { FormField } from "@/components/FormField";
import { GlassCard } from "@/components/GlassCard";
import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { formatCurrency } from "@/utils/formatting";

export default function AddEntry() {
  const params = useLocalSearchParams<{ odometer?: string; price?: string; litres?: string; type?: string }>();
  const [type, setType] = useState<"fuel" | "oil">("fuel");
  const [odometer, setOdometer] = useState("");
  const [price, setPrice] = useState("");
  const [litres, setLitres] = useState("");
  const [total, setTotal] = useState("");
  const [brand, setBrand] = useState("");
  const [notes, setNotes] = useState("");
  const addFuelLog = useBikeStore((state) => state.addFuelLog);
  const addOilChange = useBikeStore((state) => state.addOilChange);
  const calculated = Number(price) * Number(litres);
  const odometerRef = useRef<TextInput>(null);
  const priceRef = useRef<TextInput>(null);
  const litresRef = useRef<TextInput>(null);
  const totalRef = useRef<TextInput>(null);
  const brandRef = useRef<TextInput>(null);
  const notesRef = useRef<TextInput>(null);

  useEffect(() => {
    if (params.odometer) setOdometer(params.odometer);
    if (params.price) setPrice(params.price);
    if (params.litres) setLitres(params.litres);
    if (params.type === "fuel" || params.type === "oil") setType(params.type);
  }, [params.litres, params.odometer, params.price, params.type]);

  const save = () => {
    const km = Number(odometer);
    if (!km) return;
    const loggedAt = new Date().toISOString();
    const id = `${Date.now()}`;
    if (type === "fuel") {
      const pricePerLitre = Number(price);
      const filled = Number(litres);
      if (!pricePerLitre || !filled) return;
      addFuelLog({ id, odometerKm: km, pricePerLitre, litres: filled, totalCost: Number(total) || pricePerLitre * filled, loggedAt });
    } else {
      addOilChange({ id, odometerKm: km, oilBrand: brand.trim(), notes: notes.trim(), loggedAt });
    }
    setOdometer("");
    setPrice("");
    setLitres("");
    setTotal("");
    setBrand("");
    setNotes("");
    router.replace("/");
  };

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <KeyboardAwareScrollView
        contentContainerStyle={{ gap: 20, padding: theme.layout.screenPadding, paddingBottom: theme.layout.formBottomPadding }}
        enableOnAndroid
        extraHeight={140}
        extraScrollHeight={90}
        keyboardDismissMode="interactive"
        keyboardOpeningTime={0}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
          <View>
            <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.regular, fontSize: 10, letterSpacing: 2 }}>FARAZIO MOTO</Text>
            <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 30, letterSpacing: -1, marginTop: 5 }}>Log entry</Text>
          </View>

          <View style={{ backgroundColor: theme.colors.elevated, borderRadius: theme.radii.pill, flexDirection: "row", padding: 6 }}>
            {(["fuel", "oil"] as const).map((item) => (
              <Pressable key={item} onPress={() => setType(item)} style={({ pressed }) => ({ backgroundColor: type === item ? theme.colors.chrome : pressed ? "rgba(255,255,255,0.06)" : "transparent", borderRadius: theme.radii.pill, flex: 1, padding: 12 })}>
                <Text style={{ color: type === item ? "#000000" : theme.colors.secondary, fontFamily: type === item ? theme.fonts.semibold : theme.fonts.regular, fontSize: 11, textAlign: "center" }}>{item === "fuel" ? "Fuel fill" : "Oil change"}</Text>
              </Pressable>
            ))}
          </View>

          <GlassCard style={{ gap: 23 }}>
            <FormField
              ref={odometerRef}
              blurOnSubmit={false}
              keyboardType="numeric"
              label="Current odometer (km)"
              onChangeText={setOdometer}
              onSubmitEditing={() => (type === "fuel" ? priceRef.current?.focus() : brandRef.current?.focus())}
              placeholder="0 km"
              returnKeyType="next"
              value={odometer}
            />
            {type === "fuel" ? (
              <>
                <FormField
                  ref={priceRef}
                  blurOnSubmit={false}
                  keyboardType="decimal-pad"
                  label="Price per litre (Rs.)"
                  onChangeText={setPrice}
                  onSubmitEditing={() => litresRef.current?.focus()}
                  placeholder="0"
                  returnKeyType="next"
                  value={price}
                />
                <FormField
                  ref={litresRef}
                  blurOnSubmit={false}
                  keyboardType="decimal-pad"
                  label="Litres filled"
                  onChangeText={setLitres}
                  onSubmitEditing={() => totalRef.current?.focus()}
                  placeholder="0.0"
                  returnKeyType="next"
                  value={litres}
                />
                <FormField
                  ref={totalRef}
                  keyboardType="decimal-pad"
                  label="Total cost (Rs.)"
                  onChangeText={setTotal}
                  onSubmitEditing={save}
                  placeholder={calculated ? formatCurrency(calculated) : "Auto-calculated"}
                  returnKeyType="done"
                  value={total}
                />
              </>
            ) : (
              <>
                <FormField
                  ref={brandRef}
                  blurOnSubmit={false}
                  label="Oil brand / type"
                  onChangeText={setBrand}
                  onSubmitEditing={() => notesRef.current?.focus()}
                  placeholder="Honda 20W-40"
                  returnKeyType="next"
                  value={brand}
                />
                <FormField
                  ref={notesRef}
                  blurOnSubmit
                  label="Notes (optional)"
                  multiline
                  numberOfLines={3}
                  onChangeText={setNotes}
                  onSubmitEditing={save}
                  placeholder="Service notes"
                  returnKeyType="done"
                  style={{ fontSize: 16, minHeight: 62, textAlignVertical: "top" }}
                  value={notes}
                />
              </>
            )}
          </GlassCard>

          <Pressable onPress={() => router.push("/scanner")} style={({ pressed }) => ({ backgroundColor: pressed ? "rgba(255,255,255,0.04)" : "transparent", borderColor: theme.colors.cardBorder, borderRadius: 16, borderStyle: "dashed", borderWidth: 1, opacity: pressed ? 0.82 : 1, padding: 15 })}>
            <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.regular, fontSize: 11, textAlign: "center" }}>SCAN WITH CAMERA</Text>
          </Pressable>
          <Pressable onPress={save} style={({ pressed }) => ({ backgroundColor: theme.colors.chrome, borderRadius: 16, opacity: pressed ? 0.86 : 1, padding: 17, transform: [{ scale: pressed ? 0.99 : 1 }] })}>
            <Text style={{ color: "#000000", fontFamily: theme.fonts.semibold, fontSize: 13, textAlign: "center" }}>SAVE ENTRY</Text>
          </Pressable>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
