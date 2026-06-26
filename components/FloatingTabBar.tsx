import { useEffect, useRef, useState } from "react";
import { Animated, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";

import { theme } from "@/constants/theme";
import { useBikeStore } from "@/store/bikeStore";
import { exportIgnoredRows, exportWorkbook, importWorkbook, ImportProgress, ImportResult } from "@/utils/devToolsExcel";
import { getMaintenanceScore } from "@/utils/predictions";

const labels: Record<string, string> = {
  add: "Add",
  garage: "Profile",
  history: "History",
  index: "Garage",
};
const appVersion = "1.0.0";
const tapWindowMs = 2000;
const emptyImportProgress: ImportProgress = { current: 0, detected: 0, duplicates: 0, ignored: 0, imported: 0, total: 0 };

export function FloatingTabBar({ navigation, state }: BottomTabBarProps) {
  const [devToolsVisible, setDevToolsVisible] = useState(false);
  const [importProgress, setImportProgress] = useState<ImportProgress>(emptyImportProgress);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [importState, setImportState] = useState<"idle" | "processing" | "result">("idle");
  const [toast, setToast] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const lastProfileTap = useRef(0);
  const profileTapCount = useRef(0);
  const progressAnim = useRef(new Animated.Value(0)).current;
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

  useEffect(() => {
    const ratio = importProgress.total ? importProgress.current / importProgress.total : 0;
    Animated.timing(progressAnim, {
      duration: 120,
      toValue: Math.max(0, Math.min(1, ratio)),
      useNativeDriver: false,
    }).start();
  }, [importProgress, progressAnim]);

  const resetProfileTapCounter = () => {
    lastProfileTap.current = 0;
    profileTapCount.current = 0;
  };

  const resetImportUi = () => {
    setImportState("idle");
    setImportProgress(emptyImportProgress);
    setImportResult(null);
    progressAnim.setValue(0);
  };

  const showToast = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  };

  const closeDevTools = () => {
    if (importState === "processing") return;
    setDevToolsVisible(false);
    resetImportUi();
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

      resetImportUi();
      setImportState("processing");
      const nextResult = await importWorkbook(result.assets[0].uri, setImportProgress);
      setImportResult(nextResult);
      setImportState("result");
      if (!nextResult.validRows) showToast("No valid records found in file.");
    } catch (error) {
      resetImportUi();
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

  const handleIgnoredExport = async () => {
    if (!importResult?.ignoredRows.length) return;
    try {
      setWorking(true);
      await exportIgnoredRows(importResult.ignoredRows);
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

      <DevToolsSheet
        importProgress={importProgress}
        importResult={importResult}
        importState={importState}
        onClose={closeDevTools}
        onDone={closeDevTools}
        onExport={handleExport}
        onExportIgnored={handleIgnoredExport}
        onImport={handleImport}
        progressAnim={progressAnim}
        visible={devToolsVisible}
        working={working}
      />
      {toast && <DevToolsToast message={toast} />}
    </View>
  );
}

function GarageIcon() {
  return (
    <Svg fill="none" height={16} viewBox="0 0 24 24" width={16}>
      <Path d="M4 10.5 12 4l8 6.5" stroke="#1A1A1A" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} />
      <Path d="M6.5 10.5V20h11v-9.5" stroke="#1A1A1A" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} />
      <Path d="M9 20v-5h6v5" stroke="#1A1A1A" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} />
    </Svg>
  );
}

function DevToolsSheet({
  importProgress,
  importResult,
  importState,
  onClose,
  onDone,
  onExport,
  onExportIgnored,
  onImport,
  progressAnim,
  visible,
  working,
}: {
  importProgress: ImportProgress;
  importResult: ImportResult | null;
  importState: "idle" | "processing" | "result";
  onClose: () => void;
  onDone: () => void;
  onExport: () => void;
  onExportIgnored: () => void;
  onImport: () => void;
  progressAnim: Animated.Value;
  visible: boolean;
  working: boolean;
}) {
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
              <Pressable disabled={working || importState === "processing"} onPress={onClose} style={({ pressed }) => ({ alignItems: "center", height: 44, justifyContent: "center", opacity: pressed ? 0.7 : 1, width: 44 })}>
                <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: theme.fonts.regular, fontSize: 22 }}>x</Text>
              </Pressable>
            </View>
          </View>

          <View style={{ gap: 12, padding: 20 }}>
            <View style={{ backgroundColor: "rgba(196,136,42,0.08)", borderColor: "rgba(196,136,42,0.2)", borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12 }}>
              <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: theme.fonts.regular, fontSize: 12, lineHeight: 19 }}>
                These tools are intended for data management only. Importing will merge with existing data. Exporting will share all current records.
              </Text>
            </View>

            {importState === "idle" && (
              <>
                <DevToolsActionCard disabled={working} icon="upload" onPress={onImport} subtitle="Load records from a .xlsx file" title="Import Data" />
                <DevToolsActionCard disabled={working} icon="download" onPress={onExport} subtitle="Share all records as a .xlsx file" title="Export Data" />
                <Text style={{ color: "rgba(255,255,255,0.2)", fontFamily: theme.fonts.regular, fontSize: 11, paddingBottom: 8, paddingTop: 4, textAlign: "center" }}>Farazio Moto - Build {appVersion}</Text>
              </>
            )}
            {importState === "processing" && <ImportProcessingView progress={importProgress} progressAnim={progressAnim} />}
            {importState === "result" && importResult && <ImportResultView onDone={onDone} onExportIgnored={onExportIgnored} result={importResult} working={working} />}
          </View>
        </View>
      </View>
    </Modal>
  );
}

function ImportProcessingView({ progress, progressAnim }: { progress: ImportProgress; progressAnim: Animated.Value }) {
  const fillWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
  return (
    <View>
      <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 22, letterSpacing: 1 }}>Importing...</Text>
      <Text style={{ color: "rgba(255,255,255,0.4)", fontFamily: theme.fonts.regular, fontSize: 12, marginBottom: 20, marginTop: 4 }}>Please keep the app open</Text>
      <View style={{ backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 3, height: 6, overflow: "hidden", width: "100%" }}>
        <Animated.View style={{ backgroundColor: "#e8d5b0", borderRadius: 3, height: 6, width: fillWidth }} />
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 10 }}>
        <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: theme.fonts.regular, fontSize: 12 }}>Processing row {progress.current} of {progress.total}</Text>
        <Text style={{ color: "#e8d5b0", fontFamily: theme.fonts.regular, fontSize: 12 }}>{progress.imported} imported - {progress.ignored + progress.duplicates} skipped</Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
        <ImportStatPill label="Detected" value={progress.detected} valueColor={theme.colors.text} />
        <ImportStatPill label="Imported" value={progress.imported} valueColor="#2ECC71" />
        <ImportStatPill label="Duplicates" value={progress.duplicates} valueColor="#C4882A" />
        <ImportStatPill label="Ignored" value={progress.ignored} valueColor="#E74C3C" />
      </View>
    </View>
  );
}

function ImportResultView({ onDone, onExportIgnored, result, working }: { onDone: () => void; onExportIgnored: () => void; result: ImportResult; working: boolean }) {
  const [duplicatesExpanded, setDuplicatesExpanded] = useState(false);
  const [ignoredExpanded, setIgnoredExpanded] = useState(false);
  const status = result.imported === 0 ? "error" : result.ignored > 0 || result.duplicates > 0 ? "partial" : "success";
  const color = status === "success" ? "#2ECC71" : status === "partial" ? "#C4882A" : "#E74C3C";
  const title = status === "success" ? "Import Complete" : status === "partial" ? "Import Finished with Warnings" : "Import Failed";

  return (
    <View style={{ gap: 16 }}>
      <View style={{ alignItems: "center" }}>
        <ResultIcon color={color} status={status} />
        <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 22, letterSpacing: 1, marginTop: 8 }}>{title}</Text>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        <ResultStatCard label="Detected" value={result.detected} valueColor={theme.colors.text} />
        <ResultStatCard label="Imported" value={result.imported} valueColor="#2ECC71" />
        <ResultStatCard label="Duplicates" value={result.duplicates} valueColor="#C4882A" />
        <ResultStatCard label="Ignored" value={result.ignored} valueColor="#E74C3C" />
      </View>

      {result.ignoredRows.length > 0 && <ExpandableRows color="#E74C3C" expanded={ignoredExpanded} onToggle={() => setIgnoredExpanded((value) => !value)} rows={result.ignoredRows} title="IGNORED ROWS" />}
      {result.duplicateRows.length > 0 && <ExpandableRows color="#C4882A" expanded={duplicatesExpanded} onToggle={() => setDuplicatesExpanded((value) => !value)} rows={result.duplicateRows} title="DUPLICATE ROWS" />}

      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable disabled={working} onPress={onDone} style={({ pressed }) => ({ alignItems: "center", backgroundColor: "#e8d5b0", borderRadius: 12, flex: 1, height: 48, justifyContent: "center", opacity: working ? 0.5 : pressed ? 0.78 : 1 })}>
          <Text style={{ color: "#111111", fontFamily: theme.fonts.display, fontSize: 17, letterSpacing: 1 }}>DONE</Text>
        </Pressable>
        {result.ignoredRows.length > 0 && (
          <Pressable disabled={working} onPress={onExportIgnored} style={({ pressed }) => ({ alignItems: "center", backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.1)", borderRadius: 12, borderWidth: 1, flex: 1, height: 48, justifyContent: "center", opacity: working ? 0.5 : pressed ? 0.78 : 1 })}>
            <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 17, letterSpacing: 1 }}>EXPORT IGNORED</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function ImportStatPill({ label, value, valueColor }: { label: string; value: number; valueColor: string }) {
  return (
    <View style={{ backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 8, flexDirection: "row", gap: 6, paddingHorizontal: 12, paddingVertical: 6 }}>
      <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: theme.fonts.regular, fontSize: 12 }}>{label}</Text>
      <Text style={{ color: valueColor, fontFamily: theme.fonts.semibold, fontSize: 12 }}>{value}</Text>
    </View>
  );
}

function ResultStatCard({ label, value, valueColor }: { label: string; value: number; valueColor: string }) {
  return (
    <View style={{ backgroundColor: "#181818", borderColor: "rgba(255,255,255,0.08)", borderRadius: 12, borderWidth: 1, flex: 1, minWidth: "48%", padding: 12 }}>
      <Text style={{ color: valueColor, fontFamily: theme.fonts.semibold, fontSize: 24 }}>{value}</Text>
      <Text style={{ color: "rgba(255,255,255,0.4)", fontFamily: theme.fonts.regular, fontSize: 11, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

function ExpandableRows({ color, expanded, onToggle, rows, title }: { color: string; expanded: boolean; onToggle: () => void; rows: ImportResult["ignoredRows"]; title: string }) {
  return (
    <View>
      <View style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ color: "rgba(255,255,255,0.4)", fontFamily: theme.fonts.semibold, fontSize: 10, letterSpacing: 1, textTransform: "uppercase" }}>{title}</Text>
        <Pressable hitSlop={8} onPress={onToggle}>
          <Text style={{ color: "#e8d5b0", fontFamily: theme.fonts.regular, fontSize: 12 }}>{expanded ? "Hide" : "Show"}</Text>
        </Pressable>
      </View>
      {expanded && (
        <ScrollView style={{ backgroundColor: "#0F0F0F", borderRadius: 10, marginTop: 8, maxHeight: 160, paddingHorizontal: 8 }}>
          {rows.map((row, index) => (
            <View key={`${row.rowNumber}-${index}`} style={{ borderBottomColor: index === rows.length - 1 ? "transparent" : "rgba(255,255,255,0.04)", borderBottomWidth: 1, flexDirection: "row", gap: 10, paddingVertical: 8 }}>
              <Text style={{ color: "rgba(255,255,255,0.6)", fontFamily: theme.fonts.semibold, fontSize: 12, minWidth: 48 }}>Row {row.rowNumber}</Text>
              <Text style={{ color, flex: 1, fontFamily: theme.fonts.regular, fontSize: 12 }}>{row.reason}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function ResultIcon({ color, status }: { color: string; status: "error" | "partial" | "success" }) {
  return (
    <Svg fill="none" height={28} viewBox="0 0 24 24" width={28}>
      {status === "success" && (
        <>
          <Path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" stroke={color} strokeWidth={2} />
          <Path d="m8 12 2.5 2.5L16 9" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
        </>
      )}
      {status === "partial" && (
        <>
          <Path d="M12 3 22 20H2L12 3Z" stroke={color} strokeLinejoin="round" strokeWidth={2} />
          <Path d="M12 9v5M12 17h.01" stroke={color} strokeLinecap="round" strokeWidth={2} />
        </>
      )}
      {status === "error" && (
        <>
          <Path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" stroke={color} strokeWidth={2} />
          <Path d="m15 9-6 6M9 9l6 6" stroke={color} strokeLinecap="round" strokeWidth={2} />
        </>
      )}
    </Svg>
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
