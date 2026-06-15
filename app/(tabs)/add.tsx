import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { FormField } from "@/components/FormField";
import { GlassCard } from "@/components/GlassCard";
import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { formatCurrency } from "@/utils/formatting";

export default function AddEntry() {
  const params = useLocalSearchParams<{ odometer?: string; price?: string; litres?: string }>();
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

  useEffect(() => {
    if (params.odometer) setOdometer(params.odometer);
    if (params.price) setPrice(params.price);
    if (params.litres) setLitres(params.litres);
  }, [params.litres, params.odometer, params.price]);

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
    setOdometer(""); setPrice(""); setLitres(""); setTotal(""); setBrand(""); setNotes("");
    router.replace("/");
  };

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ gap: 20, padding: 18, paddingBottom: 100 }} keyboardShouldPersistTaps="handled">
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 32, letterSpacing: 4 }}>LOG ENTRY</Text>
          <View style={{ backgroundColor: theme.colors.card, borderRadius: theme.radii.pill, flexDirection: "row", padding: 4 }}>
            {(["fuel", "oil"] as const).map((item) => (
              <Pressable key={item} onPress={() => setType(item)} style={{ backgroundColor: type === item ? theme.colors.divider : "transparent", borderBottomColor: type === item ? theme.colors.accent : "transparent", borderBottomWidth: 1, borderRadius: theme.radii.pill, flex: 1, padding: 12 }}>
                <Text style={{ color: type === item ? theme.colors.text : theme.colors.secondary, fontFamily: theme.fonts.regular, fontSize: 10, letterSpacing: 2, textAlign: "center" }}>{item === "fuel" ? "FUEL FILL" : "OIL CHANGE"}</Text>
              </Pressable>
            ))}
          </View>
          <GlassCard style={{ gap: 23 }}>
            <FormField label="Current odometer (km)" keyboardType="numeric" onChangeText={setOdometer} placeholder="0 km" value={odometer} />
            {type === "fuel" ? (
              <>
                <FormField label="Price per litre (Rs.)" keyboardType="decimal-pad" onChangeText={setPrice} placeholder="0" value={price} />
                <FormField label="Litres filled" keyboardType="decimal-pad" onChangeText={setLitres} placeholder="0.0" value={litres} />
                <FormField label="Total cost (Rs.)" keyboardType="decimal-pad" onChangeText={setTotal} placeholder={calculated ? formatCurrency(calculated) : "Auto-calculated"} value={total} />
              </>
            ) : (
              <>
                <FormField label="Oil brand / type" onChangeText={setBrand} placeholder="Mobil 4T 10W-40" value={brand} />
                <FormField label="Notes (optional)" multiline numberOfLines={3} onChangeText={setNotes} placeholder="Service notes" style={{ fontSize: 16, minHeight: 62, textAlignVertical: "top" }} value={notes} />
              </>
            )}
          </GlassCard>
          <Pressable onPress={() => router.push("/scanner")} style={{ borderColor: theme.colors.cardBorder, borderRadius: 14, borderStyle: "dashed", borderWidth: 1, padding: 15 }}>
            <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.regular, fontSize: 10, letterSpacing: 2, textAlign: "center" }}>SCAN WITH CAMERA</Text>
          </Pressable>
          <Pressable onPress={save} style={{ backgroundColor: "rgba(255,255,255,0.09)", borderColor: "rgba(255,255,255,0.2)", borderRadius: 14, borderWidth: 0.5, padding: 17 }}>
            <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 17, letterSpacing: 3, textAlign: "center" }}>SAVE ENTRY</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
