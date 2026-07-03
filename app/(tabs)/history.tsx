import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";

import { DateField } from "@/components/DateField";
import { EntryRow } from "@/components/EntryRow";
import { FormField } from "@/components/FormField";
import { GlassCard } from "@/components/GlassCard";
import { PriceTrendChart } from "@/components/PriceTrendChart";
import { ScreenBackground } from "@/components/ScreenBackground";
import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { Entry, ExpenseLog } from "@/store/types";
import { monthYear } from "@/utils/formatting";

const filters = ["all", "fuel", "oil_change", "expense", "note"] as const;
const filterLabels: Record<(typeof filters)[number], string> = {
  all: "ALL",
  fuel: "FUEL",
  oil_change: "OIL",
  expense: "EXPENSE",
  note: "NOTE",
};
const entryCategories = ["fuel", "oil", "expense"] as const;
const expenseCategories: ExpenseLog["category"][] = ["Parts", "Repair", "Wash", "Tyres", "Other"];

export default function History() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  const [editCategory, setEditCategory] = useState<(typeof entryCategories)[number]>("fuel");
  const [date, setDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [odometer, setOdometer] = useState("");
  const [price, setPrice] = useState("");
  const [litres, setLitres] = useState("");
  const [total, setTotal] = useState("");
  const [brand, setBrand] = useState("");
  const [notesText, setNotesText] = useState("");
  const [expenseCategory, setExpenseCategory] = useState<ExpenseLog["category"]>("Parts");
  const [amount, setAmount] = useState("");
  const [deleteConfirming, setDeleteConfirming] = useState(false);
  const deleteTextOpacity = useRef(new Animated.Value(1)).current;
  const deleteIconOpacity = useRef(new Animated.Value(0)).current;
  const odometerRef = useRef<TextInput>(null);
  const priceRef = useRef<TextInput>(null);
  const litresRef = useRef<TextInput>(null);
  const totalRef = useRef<TextInput>(null);
  const brandRef = useRef<TextInput>(null);
  const notesRef = useRef<TextInput>(null);
  const amountRef = useRef<TextInput>(null);
  const fuelLogs = useBikeStore((state) => state.fuelLogs);
  const oilChanges = useBikeStore((state) => state.oilChanges);
  const expenses = useBikeStore((state) => state.expenses);
  const notes = useBikeStore((state) => state.notes);
  const updateEntry = useBikeStore((state) => state.updateEntry);
  const deleteEntry = useBikeStore((state) => state.deleteEntry);

  const groups = useMemo(() => {
    const entries: Entry[] = [...fuelLogs, ...oilChanges, ...expenses, ...notes]
      .filter((item) => filter === "all" || item.type === filter)
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    return entries.reduce<Record<string, Entry[]>>((result, entry) => {
      const month = monthYear(entry.date);
      result[month] = [...(result[month] ?? []), entry];
      return result;
    }, {});
  }, [filter, fuelLogs, oilChanges, expenses, notes]);

  const calculatedFuelTotal = Math.round(Number(price) * Number(litres));
  const selectedDate = new Date(`${date || "2000-01-01"}T12:00:00`);
  const editingNote = editingEntry?.type === "note";

  useEffect(() => {
    Animated.parallel([
      Animated.timing(deleteTextOpacity, {
        duration: 150,
        toValue: deleteConfirming ? 0 : 1,
        useNativeDriver: true,
      }),
      Animated.timing(deleteIconOpacity, {
        duration: 150,
        toValue: deleteConfirming ? 1 : 0,
        useNativeDriver: true,
      }),
    ]).start();
  }, [deleteConfirming, deleteIconOpacity, deleteTextOpacity]);

  const resetDeleteConfirm = () => {
    if (deleteConfirming) setDeleteConfirming(false);
  };

  const openEditModal = (entry: Entry) => {
    setEditingEntry(entry);
    setDate(entry.date);
    setShowDatePicker(false);
    setDeleteConfirming(false);
    setOdometer(entry.odometerKm ? String(entry.odometerKm) : "");
    setNotesText(entry.type === "note" || entry.type === "oil_change" || entry.type === "expense" ? entry.notes || "" : "");
    setPrice(entry.type === "fuel" ? String(entry.pricePerLitre) : "");
    setLitres(entry.type === "fuel" ? String(entry.litres) : "");
    setTotal(entry.type === "fuel" ? String(entry.totalCost) : "");
    setBrand(entry.type === "oil_change" ? entry.oilBrand || "" : "");
    setExpenseCategory(entry.type === "expense" ? entry.category : "Parts");
    setAmount(entry.type === "expense" ? String(entry.amount) : "");
    if (entry.type === "fuel") setEditCategory("fuel");
    else if (entry.type === "oil_change") setEditCategory("oil");
    else if (entry.type === "expense") setEditCategory("expense");
    else setEditCategory("fuel");
  };

  const closeEditModal = () => {
    setEditingEntry(null);
    setShowDatePicker(false);
    setDeleteConfirming(false);
  };

  const onDateChange = (_event: DateTimePickerEvent, nextDate?: Date) => {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (!nextDate) return;
    resetDeleteConfirm();
    setDate(`${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}-${String(nextDate.getDate()).padStart(2, "0")}`);
  };

  const saveChanges = () => {
    if (!editingEntry) return;
    const base = { date, id: editingEntry.id, loggedAt: editingEntry.loggedAt };
    let nextEntry: Entry | undefined;

    if (editingNote) {
      if (!notesText.trim()) return;
      nextEntry = {
        ...base,
        type: "note",
        odometerKm: odometer ? Number(odometer) : undefined,
        notes: notesText.trim(),
      };
    } else {
      const km = Number(odometer);
      if (!km) return;
      if (editCategory === "fuel") {
        const pricePerLitre = Number(price);
        const filled = Number(litres);
        if (!pricePerLitre || !filled) return;
        nextEntry = {
          ...base,
          type: "fuel",
          odometerKm: km,
          pricePerLitre,
          litres: filled,
          totalCost: Number(total) || calculatedFuelTotal,
        };
      } else if (editCategory === "oil") {
        nextEntry = {
          ...base,
          type: "oil_change",
          odometerKm: km,
          oilBrand: brand.trim(),
          notes: notesText.trim(),
        };
      } else {
        const expenseAmount = Number(amount);
        if (!expenseAmount) return;
        nextEntry = {
          ...base,
          type: "expense",
          odometerKm: km,
          category: expenseCategory,
          amount: expenseAmount,
          notes: notesText.trim(),
        };
      }
    }

    if (editingEntry.type !== nextEntry.type) deleteEntry(editingEntry.type, editingEntry.id);
    updateEntry(nextEntry);
    closeEditModal();
  };

  const confirmDelete = () => {
    if (!editingEntry) return;
    deleteEntry(editingEntry.type, editingEntry.id);
    closeEditModal();
  };

  const setField = (setter: (value: string) => void) => (value: string) => {
    resetDeleteConfirm();
    setter(value);
  };

  return (
    <SafeAreaView style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <ScreenBackground />
      <ScrollView contentContainerStyle={{ gap: 14, padding: 16, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View>
          <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 1.1, textTransform: "uppercase" }}>SERVICE LOG</Text>
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 30, letterSpacing: -1, marginTop: 5 }}>History</Text>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {filters.map((item) => (
            <Pressable key={item} onPress={() => setFilter(item)} style={({ pressed }) => ({ backgroundColor: filter === item ? theme.colors.chrome : "rgba(255,255,255,0.04)", borderColor: filter === item ? "transparent" : "rgba(255,255,255,0.10)", borderRadius: theme.radii.pill, borderWidth: 1, justifyContent: "center", marginBottom: 4, minHeight: 38, opacity: pressed ? 0.7 : 1, paddingHorizontal: 12, paddingVertical: 8 })}>
              <Text style={{ color: filter === item ? "#000" : theme.colors.secondary, fontFamily: "Inter_600SemiBold", fontSize: 11 }}>{filterLabels[item]}</Text>
            </Pressable>
          ))}
        </View>

        <GlassCard><PriceTrendChart logs={fuelLogs} /></GlassCard>

        {Object.entries(groups).map(([month, entries]) => (
          <View key={month}>
            <Text style={{ color: theme.colors.muted, fontFamily: "Inter_600SemiBold", fontSize: 9, letterSpacing: 2, marginBottom: 10, textTransform: "uppercase" }}>{month}</Text>
            {entries.map((entry) => <EntryRow entry={entry} key={`${entry.type}-${entry.id}`} onPress={openEditModal} />)}
          </View>
        ))}

        {!Object.keys(groups).length && (
          <GlassCard style={{ gap: 8, padding: 18 }}>
            <Text style={{ color: theme.colors.text, fontFamily: "Inter_600SemiBold", fontSize: 16 }}>No entries yet</Text>
            <Text style={{ color: theme.colors.secondary, fontFamily: "Inter_400Regular", fontSize: 12 }}>Logs matching the selected filter will appear here after you save them.</Text>
          </GlassCard>
        )}
      </ScrollView>

      <Modal animationType="slide" transparent visible={Boolean(editingEntry)} onRequestClose={closeEditModal}>
        <View style={{ backgroundColor: "rgba(0,0,0,0.6)", flex: 1, justifyContent: "flex-end" }}>
          <View style={{ backgroundColor: "rgba(12,12,12,0.92)", borderTopColor: "rgba(255,255,255,0.10)", borderTopWidth: 1, borderTopLeftRadius: 20, borderTopRightRadius: 20, height: "85%", overflow: "hidden" }}>
            <View style={{ alignSelf: "center", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 2, height: 4, marginBottom: 12, marginTop: 12, width: 40 }} />
            <View style={{ alignItems: "center", borderBottomColor: "rgba(255,255,255,0.06)", borderBottomWidth: 1, flexDirection: "row", justifyContent: "space-between", paddingBottom: 12, paddingHorizontal: 20 }}>
              <Text style={{ color: "#FFFFFF", fontFamily: theme.fonts.display, fontSize: 22, letterSpacing: 1 }}>Edit Entry</Text>
              <Pressable onPress={closeEditModal} style={({ pressed }) => ({ alignItems: "center", height: 44, justifyContent: "center", opacity: pressed ? 0.7 : 1, width: 44 })}>
                <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", fontSize: 22 }}>×</Text>
              </Pressable>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
              <ScrollView
                contentContainerStyle={{ gap: 20, padding: 20, paddingBottom: 28 }}
                keyboardShouldPersistTaps="handled"
                onScrollBeginDrag={resetDeleteConfirm}
                onTouchStart={resetDeleteConfirm}
                showsVerticalScrollIndicator={false}
              >
                <DateField date={date} onPress={() => { resetDeleteConfirm(); setShowDatePicker(true); }} />
                {showDatePicker && (
                  <DateTimePicker
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    mode="date"
                    onChange={onDateChange}
                    value={selectedDate}
                  />
                )}

                {!editingNote && (
                  <View style={{ flexDirection: "row", gap: 8, justifyContent: "space-between" }}>
                    {entryCategories.map((cat) => {
                      const label = cat === "fuel" ? "Fuel Fill" : cat === "oil" ? "Oil Change" : "Expense";
                      const isSelected = editCategory === cat;
                      return (
                        <Pressable
                          key={cat}
                          onPress={() => {
                            resetDeleteConfirm();
                            setEditCategory(cat);
                          }}
                          style={({ pressed }) => ({
                            alignItems: "center",
                            backgroundColor: isSelected ? "#e8d5b0" : "rgba(255,255,255,0.06)",
                            borderColor: isSelected ? "transparent" : "rgba(255,255,255,0.06)",
                            borderRadius: 22,
                            borderWidth: 1,
                            flex: 1,
                            opacity: pressed ? 0.7 : 1,
                            paddingHorizontal: 10,
                            paddingVertical: 10,
                          })}
                        >
                          <Text style={{ color: isSelected ? "#111111" : "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 12 }}>{label}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}

                {editingNote ? (
                  <>
                    <FormField ref={notesRef} blurOnSubmit={false} label="Note Content" multiline numberOfLines={6} onChangeText={setField(setNotesText)} placeholder="Write your note..." returnKeyType="next" style={{ minHeight: 120, textAlignVertical: "top" }} value={notesText} />
                    <FormField ref={odometerRef} keyboardType="numeric" label="Odometer (km, optional)" onChangeText={setField(setOdometer)} onSubmitEditing={saveChanges} placeholder="0 km" returnKeyType="done" value={odometer} />
                  </>
                ) : (
                  <>
                    <FormField
                      ref={odometerRef}
                      blurOnSubmit={false}
                      keyboardType="numeric"
                      label="Current odometer (km)"
                      onChangeText={setField(setOdometer)}
                      onSubmitEditing={() => {
                        if (editCategory === "fuel") priceRef.current?.focus();
                        else if (editCategory === "oil") brandRef.current?.focus();
                        else amountRef.current?.focus();
                      }}
                      placeholder="0 km"
                      returnKeyType="next"
                      value={odometer}
                    />

                    {editCategory === "fuel" && (
                      <>
                        <FormField ref={priceRef} blurOnSubmit={false} keyboardType="decimal-pad" label="Price per litre (Rs.)" onChangeText={setField(setPrice)} onSubmitEditing={() => litresRef.current?.focus()} placeholder="0.00" returnKeyType="next" value={price} />
                        <FormField ref={litresRef} blurOnSubmit={false} keyboardType="decimal-pad" label="Litres filled" onChangeText={setField(setLitres)} onSubmitEditing={() => totalRef.current?.focus()} placeholder="0.00" returnKeyType="next" value={litres} />
                        <FormField ref={totalRef} editable={false} keyboardType="decimal-pad" label="Total cost (Rs.)" onChangeText={setField(setTotal)} onSubmitEditing={saveChanges} placeholder="0" returnKeyType="done" value={total || (calculatedFuelTotal ? String(calculatedFuelTotal) : "")} />
                      </>
                    )}

                    {editCategory === "oil" && (
                      <>
                        <FormField ref={brandRef} blurOnSubmit={false} label="Oil brand / type" onChangeText={setField(setBrand)} onSubmitEditing={() => notesRef.current?.focus()} placeholder="Honda 20W-40" returnKeyType="next" value={brand} />
                        <FormField ref={notesRef} blurOnSubmit label="Notes (optional)" multiline numberOfLines={3} onChangeText={setField(setNotesText)} onSubmitEditing={saveChanges} placeholder="Service details..." returnKeyType="done" value={notesText} />
                      </>
                    )}

                    {editCategory === "expense" && (
                      <>
                        <View style={{ gap: 8 }}>
                          <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 11, fontWeight: "700", letterSpacing: 1.1, textTransform: "uppercase" }}>Category</Text>
                          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                            {expenseCategories.map((cat) => {
                              const isCatSelected = expenseCategory === cat;
                              return (
                                <Pressable
                                  key={cat}
                                  onPress={() => {
                                    resetDeleteConfirm();
                                    setExpenseCategory(cat);
                                  }}
                                  style={({ pressed }) => ({
                                    backgroundColor: isCatSelected ? "#e8d5b0" : "rgba(255,255,255,0.06)",
                                    borderColor: isCatSelected ? "transparent" : "rgba(255,255,255,0.06)",
                                    borderRadius: 20,
                                    borderWidth: 1,
                                    opacity: pressed ? 0.7 : 1,
                                    paddingHorizontal: 12,
                                    paddingVertical: 8,
                                  })}
                                >
                                  <Text style={{ color: isCatSelected ? "#111111" : "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 13 }}>{cat}</Text>
                                </Pressable>
                              );
                            })}
                          </View>
                        </View>
                        <FormField ref={amountRef} blurOnSubmit={false} keyboardType="numeric" label="Amount (Rs.)" onChangeText={setField(setAmount)} onSubmitEditing={() => notesRef.current?.focus()} placeholder="0.00" returnKeyType="next" value={amount} />
                        <FormField ref={notesRef} blurOnSubmit label="Notes (optional)" multiline numberOfLines={3} onChangeText={setField(setNotesText)} onSubmitEditing={saveChanges} placeholder="Washing, tyres replace, etc..." returnKeyType="done" value={notesText} />
                      </>
                    )}
                  </>
                )}
              </ScrollView>

              <View style={{ backgroundColor: "#111111", borderTopColor: "rgba(255,255,255,0.06)", borderTopWidth: 1, flexDirection: "row", gap: 10, paddingHorizontal: 20, paddingVertical: 16 }}>
                <Pressable onPress={saveChanges} style={({ pressed }) => ({ alignItems: "center", backgroundColor: "#e8d5b0", borderRadius: 12, flex: 1, height: 48, justifyContent: "center", opacity: pressed ? 0.78 : 1 })}>
                  <Text style={{ color: "#111111", fontFamily: theme.fonts.display, fontSize: 17, letterSpacing: 1 }}>SAVE CHANGES</Text>
                </Pressable>

                <View style={{ backgroundColor: "rgba(196,136,42,0.12)", borderColor: "rgba(196,136,42,0.25)", borderRadius: 12, borderWidth: 1, flex: 1, height: 48, overflow: "hidden" }}>
                  <Animated.View pointerEvents={deleteConfirming ? "none" : "auto"} style={{ bottom: 0, left: 0, opacity: deleteTextOpacity, position: "absolute", right: 0, top: 0 }}>
                    <Pressable onPress={() => setDeleteConfirming(true)} style={({ pressed }) => ({ alignItems: "center", flex: 1, justifyContent: "center", opacity: pressed ? 0.78 : 1 })}>
                      <Text style={{ color: "#C4882A", fontFamily: theme.fonts.display, fontSize: 17, letterSpacing: 1 }}>DELETE</Text>
                    </Pressable>
                  </Animated.View>
                  <Animated.View pointerEvents={deleteConfirming ? "auto" : "none"} style={{ bottom: 0, flexDirection: "row", left: 0, opacity: deleteIconOpacity, position: "absolute", right: 0, top: 0 }}>
                      <Pressable onPress={confirmDelete} style={({ pressed }) => ({ alignItems: "center", flex: 1, justifyContent: "center", opacity: pressed ? 0.78 : 1 })}>
                        <Text style={{ color: "#2ECC71", fontFamily: "Inter_600SemiBold", fontSize: 20 }}>✓</Text>
                      </Pressable>
                      <View style={{ backgroundColor: "rgba(255,255,255,0.1)", width: 1 }} />
                      <Pressable onPress={() => setDeleteConfirming(false)} style={({ pressed }) => ({ alignItems: "center", flex: 1, justifyContent: "center", opacity: pressed ? 0.78 : 1 })}>
                        <Text style={{ color: "#E74C3C", fontFamily: "Inter_600SemiBold", fontSize: 20 }}>✕</Text>
                      </Pressable>
                  </Animated.View>
                </View>
              </View>
            </KeyboardAvoidingView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
