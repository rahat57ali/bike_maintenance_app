// QA pass — Restructured Add screen with a clean 2-tab layout ("Log Entry" and "Add Note"), a 3-category switcher within Log Entry, custom styled chips/inputs matching the design system, auto-calculation, camera scan integration, and custom save logic.
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, Text, TextInput, View } from "react-native";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { DateField } from "@/components/DateField";
import { FormField } from "@/components/FormField";
import { GlassCard } from "@/components/GlassCard";
import { ScreenBackground } from "@/components/ScreenBackground";
import { theme } from "@/constants/theme";
import { getTodayDate, useBikeStore } from "@/store/bikeStore";

const EXPENSE_CATEGORIES = ["Parts", "Repair", "Wash", "Tyres", "Other"] as const;
const compactLabelGap = 4;

export default function AddEntry() {
  const params = useLocalSearchParams<{ odometer?: string; price?: string; litres?: string; tab?: string; category?: string }>();
  
  // Tabs: "entry" | "note"
  const [mainTab, setMainTab] = useState<"entry" | "note">("entry");
  
  // Categories for Entry tab: "fuel" | "oil" | "expense"
  const [category, setCategory] = useState<"fuel" | "oil" | "expense">("fuel");
  
  // Form fields state
  const [odometer, setOdometer] = useState("");
  const [price, setPrice] = useState("");
  const [litres, setLitres] = useState("");
  const [total, setTotal] = useState("");
  const [brand, setBrand] = useState("");
  const [notes, setNotes] = useState("");
  const [expenseCategory, setExpenseCategory] = useState<(typeof EXPENSE_CATEGORIES)[number]>("Parts");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(getTodayDate());
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Note tab state
  const [noteOdometer, setNoteOdometer] = useState("");
  const [noteContent, setNoteContent] = useState("");

  const addFuelLog = useBikeStore((state) => state.addFuelLog);
  const addOilChange = useBikeStore((state) => state.addOilChange);
  const addExpense = useBikeStore((state) => state.addExpense);
  const addNote = useBikeStore((state) => state.addNote);

  const calculatedFuelTotal = Math.round(Number(price) * Number(litres));
  const hasOdometer = Number(odometer) > 0;
  const canSave =
    mainTab === "note"
      ? noteContent.trim().length > 0
      : category === "fuel"
      ? hasOdometer && Number(price) > 0 && Number(litres) > 0
      : category === "oil"
      ? hasOdometer && brand.trim().length > 0
      : hasOdometer && Number(amount) > 0;

  // Refs
  const odometerRef = useRef<TextInput>(null);
  const priceRef = useRef<TextInput>(null);
  const litresRef = useRef<TextInput>(null);
  const totalRef = useRef<TextInput>(null);
  const brandRef = useRef<TextInput>(null);
  const notesRef = useRef<TextInput>(null);
  const amountRef = useRef<TextInput>(null);
  
  const noteOdometerRef = useRef<TextInput>(null);
  const noteContentRef = useRef<TextInput>(null);

  useEffect(() => {
    if (params.odometer) {
      if (mainTab === "note") {
        setNoteOdometer(params.odometer);
      } else {
        setOdometer(params.odometer);
      }
    }
    if (params.price) setPrice(params.price);
    if (params.litres) setLitres(params.litres);
    
    if (params.tab === "note") {
      setMainTab("note");
    } else if (params.tab === "log" || params.tab === "entry") {
      setMainTab("entry");
    }
    
    if (params.category === "fuel" || params.category === "oil" || params.category === "expense") {
      setCategory(params.category);
    }
  }, [params, mainTab]);

  const save = () => {
    if (!canSave) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    if (mainTab === "entry") {
      const km = Number(odometer);
      if (!km) return;

      if (category === "fuel") {
        const pricePerLitre = Number(price);
        const filled = Number(litres);
        if (!pricePerLitre || !filled) return;
        addFuelLog({
          id,
          type: "fuel",
          date,
          odometerKm: km,
          pricePerLitre,
          litres: filled,
          totalCost: Number(total) || calculatedFuelTotal,
        });
      } else if (category === "oil") {
        addOilChange({
          id,
          type: "oil_change",
          date,
          odometerKm: km,
          oilBrand: brand.trim(),
          notes: notes.trim(),
        });
      } else if (category === "expense") {
        const expenseAmount = Number(amount);
        if (!expenseAmount) return;
        addExpense({
          id,
          type: "expense",
          date,
          odometerKm: km,
          category: expenseCategory,
          amount: expenseAmount,
          notes: notes.trim(),
        });
      }
    } else {
      // Add Note tab
      if (!noteContent.trim()) return;
      addNote({
        id,
        type: "note",
        date,
        odometerKm: noteOdometer ? Number(noteOdometer) : undefined,
        notes: noteContent.trim(),
      });
    }

    // Reset fields
    setOdometer("");
    setPrice("");
    setLitres("");
    setTotal("");
    setBrand("");
    setNotes("");
    setAmount("");
    setNoteOdometer("");
    setNoteContent("");
    setDate(getTodayDate());
    router.replace("/");
  };

  const selectedDate = new Date(`${date}T12:00:00`);
  const onDateChange = (_event: DateTimePickerEvent, nextDate?: Date) => {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (!nextDate) return;
    setDate(`${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}-${String(nextDate.getDate()).padStart(2, "0")}`);
  };

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <ScreenBackground />
      <KeyboardAwareScrollView
        contentContainerStyle={{ gap: 12, paddingHorizontal: 16, paddingBottom: 20, paddingTop: 16 }}
        enableOnAndroid
        extraHeight={140}
        extraScrollHeight={90}
        keyboardDismissMode="interactive"
        keyboardOpeningTime={0}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ marginBottom: 0 }}>
          <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 1.1, marginBottom: 4, textTransform: "uppercase" }}>FARAZIO MOTO</Text>
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 32, letterSpacing: 1 }}>Log entry</Text>
        </View>

        {/* Exactly 2 Tabs: Log Entry vs Add Note */}
        <View style={{ ...theme.styles.glassCard, borderRadius: 22, flexDirection: "row", height: 40, padding: 3 }}>
          <Pressable
            onPress={() => setMainTab("entry")}
            style={({ pressed }) => ({
              backgroundColor: mainTab === "entry" ? "#e8d5b0" : pressed ? "rgba(255,255,255,0.06)" : "transparent",
              borderRadius: 22,
              flex: 1,
              justifyContent: "center",
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text style={{ color: mainTab === "entry" ? "#111111" : "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 12, textAlign: "center" }}>Log Entry</Text>
          </Pressable>
          <Pressable
            onPress={() => setMainTab("note")}
            style={({ pressed }) => ({
              backgroundColor: mainTab === "note" ? "#e8d5b0" : pressed ? "rgba(255,255,255,0.06)" : "transparent",
              borderRadius: 22,
              flex: 1,
              justifyContent: "center",
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text style={{ color: mainTab === "note" ? "#111111" : "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 12, textAlign: "center" }}>Add Note</Text>
          </Pressable>
        </View>

        {mainTab === "entry" ? (
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: "row", gap: 8, justifyContent: "space-between" }}>
              {(["fuel", "oil", "expense"] as const).map((cat) => {
                const label = cat === "fuel" ? "Fuel Fill" : cat === "oil" ? "Oil Change" : "Expense";
                const isSelected = category === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={({ pressed }) => ({
                      backgroundColor: isSelected ? "#e8d5b0" : "rgba(255,255,255,0.04)",
                      borderColor: isSelected ? "transparent" : "rgba(255,255,255,0.10)",
                      borderWidth: 1,
                      borderRadius: 22,
                      height: 32,
                      paddingHorizontal: 12,
                      flex: 1,
                      alignItems: "center",
                      justifyContent: "center",
                      opacity: pressed ? 0.7 : 1,
                    })}
                  >
                    <Text style={{ color: isSelected ? "#111111" : "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 12 }}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <GlassCard style={{ gap: 10, padding: 12 }}>
              <DateField date={date} labelGap={compactLabelGap} onPress={() => setShowDatePicker(true)} />
              {showDatePicker && (
                <DateTimePicker
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  mode="date"
                  onChange={onDateChange}
                  value={selectedDate}
                />
              )}

              {/* Odometer Field */}
              <FormField
                ref={odometerRef}
                blurOnSubmit={false}
                keyboardType="numeric"
                labelGap={compactLabelGap}
                label="Current odometer (km)"
                onChangeText={setOdometer}
                onSubmitEditing={() => {
                  if (category === "fuel") priceRef.current?.focus();
                  else if (category === "oil") brandRef.current?.focus();
                  else amountRef.current?.focus();
                }}
                placeholder="0 km"
                returnKeyType="next"
                value={odometer}
              />

              {category === "fuel" && (
                <>
                  <FormField
                    ref={priceRef}
                    blurOnSubmit={false}
                    keyboardType="decimal-pad"
                    labelGap={compactLabelGap}
                    label="Price per litre (Rs.)"
                    onChangeText={setPrice}
                    onSubmitEditing={() => litresRef.current?.focus()}
                    placeholder="0.00"
                    returnKeyType="next"
                    value={price}
                  />
                  <FormField
                    ref={litresRef}
                    blurOnSubmit={false}
                    keyboardType="decimal-pad"
                    labelGap={compactLabelGap}
                    label="Litres filled"
                    onChangeText={setLitres}
                    onSubmitEditing={() => totalRef.current?.focus()}
                    placeholder="0.00"
                    returnKeyType="next"
                    value={litres}
                  />
                  <FormField
                    ref={totalRef}
                    keyboardType="decimal-pad"
                    labelGap={compactLabelGap}
                    label="Total cost (Rs.)"
                    onChangeText={setTotal}
                    onSubmitEditing={save}
                    placeholder="0"
                    returnKeyType="done"
                    editable={false} // Auto-calculated visual feedback
                    value={total || (calculatedFuelTotal ? String(calculatedFuelTotal) : "")}
                  />
                </>
              )}

              {category === "oil" && (
                <>
                  <FormField
                    ref={brandRef}
                    blurOnSubmit={false}
                    labelGap={compactLabelGap}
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
                    labelGap={compactLabelGap}
                    label="Notes (optional)"
                    multiline
                    numberOfLines={3}
                    onChangeText={setNotes}
                    onSubmitEditing={save}
                    placeholder="Service details..."
                    returnKeyType="done"
                    value={notes}
                  />
                </>
              )}

              {category === "expense" && (
                <>
                  <View style={{ gap: compactLabelGap }}>
                    <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 11, fontWeight: "700", letterSpacing: 1.1, textTransform: "uppercase" }}>Category</Text>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                      {EXPENSE_CATEGORIES.map((cat) => {
                        const isCatSelected = expenseCategory === cat;
                        return (
                          <Pressable
                            key={cat}
                            onPress={() => setExpenseCategory(cat)}
                            style={({ pressed }) => ({
                              backgroundColor: isCatSelected ? "#e8d5b0" : "rgba(255,255,255,0.06)",
                              borderRadius: 20,
                              borderColor: isCatSelected ? "transparent" : "rgba(255,255,255,0.06)",
                              borderWidth: 1,
                              paddingHorizontal: 12,
                              paddingVertical: 8,
                              opacity: pressed ? 0.7 : 1,
                            })}
                          >
                            <Text style={{ color: isCatSelected ? "#111111" : "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 13 }}>{cat}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

                  <FormField
                    ref={amountRef}
                    blurOnSubmit={false}
                    keyboardType="numeric"
                    labelGap={compactLabelGap}
                    label="Amount (Rs.)"
                    onChangeText={setAmount}
                    onSubmitEditing={() => notesRef.current?.focus()}
                    placeholder="0.00"
                    returnKeyType="next"
                    value={amount}
                  />
                  <FormField
                    ref={notesRef}
                    blurOnSubmit
                    labelGap={compactLabelGap}
                    label="Notes (optional)"
                    multiline
                    numberOfLines={3}
                    onChangeText={setNotes}
                    onSubmitEditing={save}
                    placeholder="Washing, tyres replace, etc..."
                    returnKeyType="done"
                    value={notes}
                  />
                </>
              )}
            </GlassCard>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                disabled={!canSave}
                onPress={save}
                style={({ pressed }) => ({
                  alignItems: "center",
                  backgroundColor: "#e8d5b0",
                  borderRadius: 14,
                  flex: 1,
                  flexDirection: "row",
                  gap: 7,
                  height: 50,
                  justifyContent: "center",
                  opacity: !canSave ? 0.35 : pressed ? 0.7 : 1,
                  transform: [{ scale: canSave && pressed ? 0.97 : 1 }],
                })}
              >
                <ActionIcon color="#111111" name="save" />
                <Text style={{ color: "#111111", fontFamily: "Inter_600SemiBold", fontSize: 15, fontWeight: "700" }}>SAVE</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push("/scanner")}
                style={({ pressed }) => ({
                  alignItems: "center",
                  backgroundColor: pressed ? "rgba(255,255,255,0.04)" : "transparent",
                  borderColor: theme.colors.cardBorder,
                  borderRadius: 14,
                  borderStyle: "dashed",
                  borderWidth: 1,
                  flex: 1,
                  flexDirection: "row",
                  gap: 7,
                  height: 50,
                  justifyContent: "center",
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <ActionIcon color={theme.colors.secondary} name="scan" />
                <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 0.8, textAlign: "center", textTransform: "uppercase" }}>SCAN WITH CAMERA</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          /* Add Note Tab */
          <GlassCard style={{ gap: 10, padding: 12 }}>
            <DateField date={date} labelGap={compactLabelGap} onPress={() => setShowDatePicker(true)} />
            {showDatePicker && (
              <DateTimePicker
                display={Platform.OS === "ios" ? "spinner" : "default"}
                mode="date"
                onChange={onDateChange}
                value={selectedDate}
              />
            )}

            <FormField
              ref={noteContentRef}
              blurOnSubmit={false}
              labelGap={compactLabelGap}
              label="Note Content"
              multiline
              numberOfLines={6}
              onChangeText={setNoteContent}
              onSubmitEditing={() => noteOdometerRef.current?.focus()}
              placeholder="Write your note..."
              returnKeyType="next"
              style={{ minHeight: 120, textAlignVertical: "top" }}
              value={noteContent}
            />
            <FormField
              ref={noteOdometerRef}
              keyboardType="numeric"
              labelGap={compactLabelGap}
              label="Odometer (km, optional)"
              onChangeText={setNoteOdometer}
              onSubmitEditing={save}
              placeholder="0 km"
              returnKeyType="done"
              value={noteOdometer}
            />
          </GlassCard>
        )}

        {mainTab === "note" && (
          <Pressable
            disabled={!canSave}
            onPress={save}
            style={({ pressed }) => ({
              alignItems: "center",
              backgroundColor: "#e8d5b0",
              borderRadius: 14,
              flexDirection: "row",
              gap: 7,
              height: 50,
              justifyContent: "center",
              opacity: !canSave ? 0.35 : pressed ? 0.7 : 1,
              transform: [{ scale: canSave && pressed ? 0.97 : 1 }],
            })}
          >
            <ActionIcon color="#111111" name="save" />
            <Text style={{ color: "#111111", fontFamily: "Inter_600SemiBold", fontSize: 15, fontWeight: "700" }}>SAVE</Text>
          </Pressable>
        )}
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

function ActionIcon({ color, name }: { color: string; name: "save" | "scan" }) {
  return (
    <Svg fill="none" height={16} viewBox="0 0 24 24" width={16}>
      {name === "save" ? (
        <Path d="M5 4h11l3 3v13H5V4Zm3 0v6h8V4M8 20v-6h8v6" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
      ) : (
        <Path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M8 12h8M12 8v8" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
      )}
    </Svg>
  );
}
