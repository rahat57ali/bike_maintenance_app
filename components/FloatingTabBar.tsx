import { useEffect, useRef, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";

import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { exportWorkbook, importWorkbook } from "@/utils/devToolsExcel";
import { getMaintenanceScore } from "@/utils/predictions";

const labels: Record<string, string> = {
  index: "Garage",
  history: "History",
  add: "Add",
  garage: "Profile",
};
const appVersion = "1.0.0";
const tapWindowMs = 2000;

function GarageIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M4 10.5 12 4l8 6.5" stroke="#1A1A1A" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M6.5 10.5V20h11v-9.5" stroke="#1A1A1A" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M9 20v-5h6v5" stroke="#1A1A1A" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const [devToolsVisible, setDevToolsVisible] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const profileTapCount = useRef(0);
  const lastProfileTap = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRoute = state.routes[state.index]?.name;
  const fuelLogs = useBikeStore((store) => store.fuelLogs);
  const oilChanges = useBikeStore((store) => store.oilChanges);
  const expenses = useBikeStore((store) => store.expenses);
  const notes = useBikeStore((store) => store.notes);
  const intervalKm = useBikeStore((store) => store.settings.oilIntervalKm);
  const currentKm = Math.max(0, ...fuelLogs.map((item) => item.odometerKm), ...oilChanges.map((item) => item.odometerKm), ...expenses.map((item) => item.odometerKm), ...notes.map((item) => item.odometerKm || 0));
  const latestOilChange = [...oilChanges].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))[0];
  const lastOilKm = latestOilChange?.odometerKm ?? currentKm;
  const score = getMaintenanceScore(lastOilKm, intervalKm, currentKm);
  const showOilAlert = activeRoute !== "add" && oilChanges.length > 0 && currentKm > 0 && score <= 20;

  useEffect(() => {
    if (activeRoute !== "garage") resetProfileTapCounter();
  }, [activeRoute]);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const resetProfileTapCounter = () => {
    profileTapCount.current = 0;
    lastProfileTap.current = 0;
  };

  const showToast = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  };

  const closeDevTools = () => {
    setDevToolsVisible(false);
    resetProfileTapCounter();
  };

  const handleTabPress = async (routeName: string) => {
    navigation.navigate(routeName);
    if (routeName !== "garage") {
      resetProfileTapCounter();
      return;
    }

    const now = Date.now();
    profileTapCount.current = now - lastProfileTap.current <= tapWindowMs ? profileTapCount.current + 1 : 1;
    lastProfileTap.current = now;
    if (profileTapCount.current >= 5) {
      resetProfileTapCounter();
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      setDevToolsVisible(true);
    }
  };

  const handleImport = async () => {
    try {
      setWorking(true);
      const result = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        multiple: false,
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      if (result.canceled) return;

      const file = result.assets[0];
      const importResult = await importWorkbook(file.uri);
      if (!importResult.validRows) {
        showToast("No valid records found in file.");
        return;
      }
      closeDevTools();
      showToast(`Import complete. ${importResult.added} records added, ${importResult.skipped} skipped.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Import failed. Please try again.");
    } finally {
      setWorking(false);
    }
  };

  const handleExport = async () => {
    try {
      setWorking(true);
      const result = await exportWorkbook();
      if (!result.exported && result.reason === "empty") showToast("No data to export.");
    } catch {
      showToast("Export failed. Please try again.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <View pointerEvents="box-none" style={{ alignItems: "center", bottom: theme.layout.dockBottomOffset, left: 0, position: "absolute", right: 0 }}>
      {showOilAlert && (
        <View style={{ alignItems: "center", backgroundColor: theme.colors.alertSurface, borderColor: "rgba(212,146,60,0.24)", borderRadius: 20, borderWidth: 1, flexDirection: "row", gap: 8, marginBottom: 10, paddingHorizontal: 18, paddingVertical: 8, ...theme.softShadow }}>
          <View style={{ backgroundColor: theme.colors.alertText, borderRadius: 4, height: 7, width: 7 }} />
          <Text style={{ color: theme.colors.alertText, fontFamily: theme.fonts.semibold, fontSize: 13 }}>Oil change due soon</Text>
        </View>
      )}

      <View style={{ alignItems: "center", alignSelf: "center", backgroundColor: "#141414", borderColor: "rgba(255,255,255,0.10)", borderRadius: 28, borderWidth: 1, flexDirection: "row", gap: 2, height: theme.layout.dockHeight, justifyContent: "center", padding: 5, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.6, shadowRadius: 20, width: 294 }}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const label = labels[route.name] ?? route.name;

          if (focused) {
            return (
              <Pressable hitSlop={8} key={route.key} onPress={() => handleTabPress(route.name)} style={({ pressed }) => ({ borderRadius: 22, flexShrink: 0, opacity: pressed ? 0.86 : 1, overflow: "hidden", transform: [{ scale: pressed ? 0.98 : 1 }] })}>
                <LinearGradient colors={["#D8D8D8", "#A8A8A8", "#C0C0C0"]} locations={[0, 0.5, 1]} style={{ alignItems: "center", borderRadius: 22, flexDirection: "row", gap: 5, minHeight: 42, paddingHorizontal: 14, paddingVertical: 8 }}>
                  <LinearGradient colors={["rgba(255,255,255,0.35)", "transparent"]} style={{ borderRadius: 22, bottom: 0, left: 0, position: "absolute", right: 0, top: 0 }} />
                  {route.name === "index" && <GarageIcon />}
                  <Text style={{ color: "#111111", fontFamily: theme.fonts.semibold, fontSize: 13 }}>{label}</Text>
                </LinearGradient>
              </Pressable>
            );
          }

          return (
            <Pressable hitSlop={8} key={route.key} onPress={() => handleTabPress(route.name)} style={({ pressed }) => ({ alignItems: "center", flexShrink: 0, opacity: pressed ? 0.7 : 1, paddingHorizontal: 10, paddingVertical: 8 })}>
              <Text style={{ color: "rgba(255,255,255,0.75)", fontFamily: theme.fonts.regular, fontSize: 13 }}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      <DevToolsSheet onClose={closeDevTools} onExport={handleExport} onImport={handleImport} visible={devToolsVisible} working={working} />
      {toast && <DevToolsToast message={toast} />}
    </View>
  );
}

function DevToolsSheet({ onClose, onExport, onImport, visible, working }: { onClose: () => void; onExport: () => void; onImport: () => void; visible: boolean; working: boolean }) {
  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={visible}>
      <View style={{ backgroundColor: "rgba(0,0,0,0.6)", flex: 1, justifyContent: "flex-end" }}>
        <View style={{ backgroundColor: "#0F0F0F", borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: "hidden" }}>
          <View style={{ alignSelf: "center", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 2, height: 4, marginBottom: 12, marginTop: 12, width: 40 }} />
          <View style={{ borderBottomColor: "rgba(255,255,255,0.06)", borderBottomWidth: 1, paddingBottom: 16, paddingHorizontal: 20 }}>
            <View style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between" }}>
              <View>
                <Text style={{ color: "#C4882A", fontFamily: "Inter_600SemiBold", fontSize: 10, fontWeight: "700", letterSpacing: 1.2, textTransform: "uppercase" }}>DEVELOPER TOOLS</Text>
                <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 26, letterSpacing: 1, marginTop: 4 }}>Dev Tools</Text>
              </View>
              <Pressable disabled={working} onPress={onClose} style={({ pressed }) => ({ alignItems: "center", height: 44, justifyContent: "center", opacity: pressed ? 0.7 : 1, width: 44 })}>
                <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: theme.fonts.regular, fontSize: 22 }}>×</Text>
              </Pressable>
            </View>
          </View>

          <View style={{ gap: 12, padding: 20 }}>
            <View style={{ backgroundColor: "rgba(196,136,42,0.08)", borderColor: "rgba(196,136,42,0.2)", borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12 }}>
              <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: theme.fonts.regular, fontSize: 12, lineHeight: 19 }}>
                These tools are intended for data management only. Importing will merge with existing data. Exporting will share all current records.
              </Text>
            </View>

            <DevToolsActionCard disabled={working} icon="upload" onPress={onImport} subtitle="Load records from a .xlsx file" title="Import Data" />
            <DevToolsActionCard disabled={working} icon="download" onPress={onExport} subtitle="Share all records as a .xlsx file" title="Export Data" />

            <Text style={{ color: "rgba(255,255,255,0.2)", fontFamily: theme.fonts.regular, fontSize: 11, paddingBottom: 8, paddingTop: 4, textAlign: "center" }}>Farazio Moto · Build {appVersion}</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function DevToolsActionCard({ disabled, icon, onPress, subtitle, title }: { disabled: boolean; icon: "download" | "upload"; onPress: () => void; subtitle: string; title: string }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        alignItems: "center",
        backgroundColor: "#181818",
        borderColor: "rgba(255,255,255,0.08)",
        borderRadius: 14,
        borderWidth: 1,
        flexDirection: "row",
        gap: 12,
        opacity: disabled ? 0.5 : pressed ? 0.78 : 1,
        padding: 16,
      })}
    >
      <DevToolsIcon name={icon} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.semibold, fontSize: 15 }}>{title}</Text>
        <Text style={{ color: "rgba(255,255,255,0.4)", fontFamily: theme.fonts.regular, fontSize: 12, marginTop: 3 }}>{subtitle}</Text>
      </View>
      <Text style={{ color: "rgba(255,255,255,0.25)", fontFamily: theme.fonts.regular, fontSize: 18 }}>{">"}</Text>
    </Pressable>
  );
}

function DevToolsIcon({ name }: { name: "download" | "upload" }) {
  return (
    <Svg fill="none" height={24} viewBox="0 0 24 24" width={24}>
      {name === "upload" ? (
        <>
          <Path d="M12 16V4m0 0 4 4m-4-4-4 4" stroke="#e8d5b0" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
          <Path d="M4 16v3h16v-3" stroke="#e8d5b0" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
        </>
      ) : (
        <>
          <Path d="M12 4v12m0 0 4-4m-4 4-4-4" stroke="#e8d5b0" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
          <Path d="M4 16v3h16v-3" stroke="#e8d5b0" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
        </>
      )}
    </Svg>
  );
}

function DevToolsToast({ message }: { message: string }) {
  return (
    <View pointerEvents="none" style={{ backgroundColor: "#181818", borderLeftColor: "#e8d5b0", borderLeftWidth: 3, borderRadius: 8, bottom: 82, left: 20, paddingHorizontal: 14, paddingVertical: 12, position: "absolute", right: 20 }}>
      <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.regular, fontSize: 13 }}>{message}</Text>
    </View>
  );
}
