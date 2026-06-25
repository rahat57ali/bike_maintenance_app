import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Platform, Pressable, Text, TextInput, View } from "react-native";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

import { DateField } from "@/components/DateField";
import { FormField } from "@/components/FormField";
import { GlassCard } from "@/components/GlassCard";
import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { Entry, ExpenseLog } from "@/store/types";

const EXPENSE_CATEGORIES = ["Parts", "Repair", "Wash", "Tyres", "Other"] as const;

export default function EditEntry() {
  const params = useLocalSearchParams<{ id?: string; type?: Entry["type"] }>();
  const fuelLogs = useBikeStore((state) => state.fuelLogs);
  const oilChanges = useBikeStore((state) => state.oilChanges);
  const expenses = useBikeStore((state) => state.expenses);
  const notesList = useBikeStore((state) => state.notes);
  const updateEntry = useBikeStore((state) => state.updateEntry);
  const deleteEntry = useBikeStore((state) => state.deleteEntry);

  const entry = useMemo(
    () => [...fuelLogs, ...oilChanges, ...expenses, ...notesList].find((item) => item.id === params.id && item.type === params.type),
    [expenses, fuelLogs, notesList, oilChanges, params.id, params.type]
  );

  const [mainTab, setMainTab] = useState<"entry" | "note">("entry");
  const [category, setCategory] = useState<"fuel" | "oil" | "expense">("fuel");
  const [date, setDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [odometer, setOdometer] = useState("");
  const [price, setPrice] = useState("");
  const [litres, setLitres] = useState("");
  const [total, setTotal] = useState("");
  const [brand, setBrand] = useState("");
  const [notes, setNotes] = useState("");
  const [expenseCategory, setExpenseCategory] = useState<ExpenseLog["category"]>("Parts");
  const [amount, setAmount] = useState("");
  const [noteOdometer, setNoteOdometer] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [loadedEntryId, setLoadedEntryId] = useState("");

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
    if (!entry) return;
    setLoadedEntryId(entry.id);
    setDate(entry.date);

    if (entry.type === "note") {
      setMainTab("note");
      setNoteOdometer(entry.odometerKm ? String(entry.odometerKm) : "");
      setNoteContent(entry.notes);
      return;
    }

    setMainTab("entry");
    setOdometer(String(entry.odometerKm));

    if (entry.type === "fuel") {
      setCategory("fuel");
      setPrice(String(entry.pricePerLitre));
      setLitres(String(entry.litres));
      setTotal(String(entry.totalCost));
    } else if (entry.type === "oil_change") {
      setCategory("oil");
      setBrand(entry.oilBrand || "");
      setNotes(entry.notes || "");
    } else {
      setCategory("expense");
      setExpenseCategory(entry.category);
      setAmount(String(entry.amount));
      setNotes(entry.notes || "");
    }
  }, [entry]);

  const selectedDate = new Date(`${date || entry?.date || "1970-01-01"}T12:00:00`);
  const onDateChange = (_event: DateTimePickerEvent, nextDate?: Date) => {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (!nextDate) return;
    setDate(`${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}-${String(nextDate.getDate()).padStart(2, "0")}`);
  };

  const save = () => {
    if (!entry || !date) return;

    const nextEntry = buildUpdatedEntry(entry.id, date);
    if (!nextEntry) return;

    if (nextEntry.type !== entry.type) {
      deleteEntry(entry.type, entry.id);
    }
    updateEntry(nextEntry);
    router.replace("/history");
  };

  const buildUpdatedEntry = (id: string, date: string): Entry | undefined => {
    if (mainTab === "note") {
      if (!noteContent.trim()) return undefined;
      return {
        id,
        type: "note",
        date,
        odometerKm: noteOdometer ? Number(noteOdometer) : undefined,
        notes: noteContent.trim(),
      };
    }

    const km = Number(odometer);
    if (!km) return undefined;

    if (category === "fuel") {
      const pricePerLitre = Number(price);
      const filled = Number(litres);
      if (!pricePerLitre || !filled) return undefined;
      return {
        id,
        type: "fuel",
        date,
        odometerKm: km,
        pricePerLitre,
        litres: filled,
        totalCost: Number(total) || pricePerLitre * filled,
      };
    }

    if (category === "oil") {
      return {
        id,
        type: "oil_change",
        date,
        odometerKm: km,
        oilBrand: brand.trim(),
        notes: notes.trim(),
      };
    }

    const expenseAmount = Number(amount);
    if (!expenseAmount) return undefined;
    return {
      id,
      type: "expense",
      date,
      odometerKm: km,
      category: expenseCategory,
      amount: expenseAmount,
      notes: notes.trim(),
    };
  };

  const confirmDelete = () => {
    if (!entry) return;
    Alert.alert("Delete this entry?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteEntry(entry.type, entry.id);
          router.replace("/history");
        },
      },
    ]);
  };

  if (!entry) {
    return (
      <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1, justifyContent: "center", padding: 16 }}>
        <GlassCard style={{ gap: 12, padding: 18 }}>
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 17 }}>Entry not found</Text>
          <Pressable onPress={() => router.replace("/history")}>
            <Text style={{ color: "#e8d5b0", fontFamily: "Inter_600SemiBold", fontSize: 13 }}>Back to History</Text>
          </Pressable>
        </GlassCard>
      </SafeAreaView>
    );
  }

  if (loadedEntryId !== entry.id || !date) {
    return (
      <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1, justifyContent: "center", padding: 16 }}>
        <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_400Regular", fontSize: 13, textAlign: "center" }}>Loading entry...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <KeyboardAwareScrollView
        contentContainerStyle={{ gap: 20, padding: 16, paddingBottom: 120 }}
        enableOnAndroid
        extraHeight={140}
        extraScrollHeight={90}
        keyboardDismissMode="interactive"
        keyboardOpeningTime={0}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 1.1, textTransform: "uppercase" }}>FARAZIO MOTO</Text>
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 32, letterSpacing: 1, marginTop: 5 }}>Edit Entry</Text>
        </View>

        <View style={{ backgroundColor: theme.colors.surface, borderRadius: 22, flexDirection: "row", padding: 4, borderColor: "rgba(255,255,255,0.06)", borderWidth: 1 }}>
          <Pressable onPress={() => setMainTab("entry")} style={({ pressed }) => ({ backgroundColor: mainTab === "entry" ? "#e8d5b0" : pressed ? "rgba(255,255,255,0.06)" : "transparent", borderRadius: 22, flex: 1, opacity: pressed ? 0.7 : 1, paddingVertical: 12 })}>
            <Text style={{ color: mainTab === "entry" ? "#111111" : "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 12, textAlign: "center" }}>Log Entry</Text>
          </Pressable>
          <Pressable onPress={() => setMainTab("note")} style={({ pressed }) => ({ backgroundColor: mainTab === "note" ? "#e8d5b0" : pressed ? "rgba(255,255,255,0.06)" : "transparent", borderRadius: 22, flex: 1, opacity: pressed ? 0.7 : 1, paddingVertical: 12 })}>
            <Text style={{ color: mainTab === "note" ? "#111111" : "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 12, textAlign: "center" }}>Add Note</Text>
          </Pressable>
        </View>

        {mainTab === "entry" ? (
          <View style={{ gap: 20 }}>
            <View style={{ flexDirection: "row", gap: 8, justifyContent: "space-between" }}>
              {(["fuel", "oil", "expense"] as const).map((cat) => {
                const label = cat === "fuel" ? "Fuel Fill" : cat === "oil" ? "Oil Change" : "Expense";
                const isSelected = category === cat;
                return (
                  <Pressable key={cat} onPress={() => setCategory(cat)} style={({ pressed }) => ({ alignItems: "center", backgroundColor: isSelected ? "rgba(232,213,176,0.12)" : "rgba(255,255,255,0.04)", borderColor: isSelected ? "#e8d5b0" : "rgba(255,255,255,0.06)", borderRadius: 22, borderWidth: 1, flex: 1, opacity: pressed ? 0.7 : 1, paddingHorizontal: 12, paddingVertical: 10 })}>
                    <Text style={{ color: isSelected ? "#e8d5b0" : "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 11 }}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <GlassCard style={{ gap: 20 }}>
              <DateField date={date} onPress={() => setShowDatePicker(true)} />
              {showDatePicker && <DateTimePicker display={Platform.OS === "ios" ? "spinner" : "default"} mode="date" onChange={onDateChange} value={selectedDate} />}

              <FormField ref={odometerRef} blurOnSubmit={false} keyboardType="numeric" label="Current odometer (km)" onChangeText={setOdometer} onSubmitEditing={() => (category === "fuel" ? priceRef.current?.focus() : category === "oil" ? brandRef.current?.focus() : amountRef.current?.focus())} placeholder="0 km" returnKeyType="next" value={odometer} />

              {category === "fuel" && (
                <>
                  <FormField ref={priceRef} blurOnSubmit={false} keyboardType="decimal-pad" label="Price per litre (Rs.)" onChangeText={setPrice} onSubmitEditing={() => litresRef.current?.focus()} placeholder="0.00" returnKeyType="next" value={price} />
                  <FormField ref={litresRef} blurOnSubmit={false} keyboardType="decimal-pad" label="Litres filled" onChangeText={setLitres} onSubmitEditing={() => totalRef.current?.focus()} placeholder="0.00" returnKeyType="next" value={litres} />
                  <FormField ref={totalRef} keyboardType="decimal-pad" label="Total cost (Rs.)" onChangeText={setTotal} onSubmitEditing={save} placeholder="0.00" returnKeyType="done" value={total} />
                </>
              )}

              {category === "oil" && (
                <>
                  <FormField ref={brandRef} blurOnSubmit={false} label="Oil brand / type" onChangeText={setBrand} onSubmitEditing={() => notesRef.current?.focus()} placeholder="Honda 20W-40" returnKeyType="next" value={brand} />
                  <FormField ref={notesRef} blurOnSubmit label="Notes (optional)" multiline numberOfLines={3} onChangeText={setNotes} onSubmitEditing={save} placeholder="Service details..." returnKeyType="done" value={notes} />
                </>
              )}

              {category === "expense" && (
                <>
                  <View style={{ gap: 8 }}>
                    <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 11, fontWeight: "700", letterSpacing: 1.1, textTransform: "uppercase" }}>Category</Text>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                      {EXPENSE_CATEGORIES.map((cat) => {
                        const isCatSelected = expenseCategory === cat;
                        return (
                          <Pressable key={cat} onPress={() => setExpenseCategory(cat)} style={({ pressed }) => ({ backgroundColor: isCatSelected ? "#e8d5b0" : "rgba(255,255,255,0.04)", borderColor: isCatSelected ? "transparent" : "rgba(255,255,255,0.06)", borderRadius: 20, borderWidth: 1, opacity: pressed ? 0.7 : 1, paddingHorizontal: 12, paddingVertical: 8 })}>
                            <Text style={{ color: isCatSelected ? "#111111" : "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 11 }}>{cat}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                  <FormField ref={amountRef} blurOnSubmit={false} keyboardType="numeric" label="Amount (Rs.)" onChangeText={setAmount} onSubmitEditing={() => notesRef.current?.focus()} placeholder="0.00" returnKeyType="next" value={amount} />
                  <FormField ref={notesRef} blurOnSubmit label="Notes (optional)" multiline numberOfLines={3} onChangeText={setNotes} onSubmitEditing={save} placeholder="Washing, tyres replace, etc..." returnKeyType="done" value={notes} />
                </>
              )}
            </GlassCard>
          </View>
        ) : (
          <GlassCard style={{ gap: 20 }}>
            <DateField date={date} onPress={() => setShowDatePicker(true)} />
            {showDatePicker && <DateTimePicker display={Platform.OS === "ios" ? "spinner" : "default"} mode="date" onChange={onDateChange} value={selectedDate} />}
            <FormField ref={noteOdometerRef} blurOnSubmit={false} keyboardType="numeric" label="Odometer (km, optional)" onChangeText={setNoteOdometer} onSubmitEditing={() => noteContentRef.current?.focus()} placeholder="0 km" returnKeyType="next" value={noteOdometer} />
            <FormField ref={noteContentRef} blurOnSubmit label="Note Content" multiline numberOfLines={6} onChangeText={setNoteContent} placeholder="Write down any issues or observations..." style={{ minHeight: 120, textAlignVertical: "top" }} value={noteContent} />
          </GlassCard>
        )}

        <Pressable onPress={save} style={({ pressed }) => ({ alignItems: "center", backgroundColor: "#e8d5b0", borderRadius: 14, height: 52, justifyContent: "center", opacity: pressed ? 0.7 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
          <Text style={{ color: "#111111", fontFamily: "Inter_600SemiBold", fontSize: 15, fontWeight: "700" }}>SAVE CHANGES</Text>
        </Pressable>

        <Pressable onPress={confirmDelete} style={({ pressed }) => ({ alignItems: "center", minHeight: 44, justifyContent: "center", opacity: pressed ? 0.7 : 1 })}>
          <Text style={{ color: "#C4882A", fontFamily: "Inter_600SemiBold", fontSize: 14, fontWeight: "600", textAlign: "center" }}>DELETE ENTRY</Text>
        </Pressable>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
