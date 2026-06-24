import { useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

import { FormField } from "@/components/FormField";
import { theme } from "@/constants/theme";

export default function Scanner() {
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [reviewing, setReviewing] = useState(false);
  const [odometer, setOdometer] = useState("");
  const [price, setPrice] = useState("");
  const [litres, setLitres] = useState("");
  const odometerInputRef = useRef<TextInput>(null);
  const priceInputRef = useRef<TextInput>(null);
  const litresInputRef = useRef<TextInput>(null);

  if (!permission?.granted) {
    return (
      <View style={{ alignItems: "center", backgroundColor: theme.colors.background, flex: 1, gap: 18, justifyContent: "center", padding: 30 }}>
        <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 28, letterSpacing: 3 }}>CAMERA ACCESS</Text>
        <Pressable onPress={requestPermission} style={{ borderColor: theme.colors.cardBorder, borderRadius: 14, borderWidth: 1, padding: 16 }}><Text style={{ color: theme.colors.text }}>ALLOW CAMERA</Text></Pressable>
        <Pressable onPress={() => router.back()}><Text style={{ color: theme.colors.secondary }}>Cancel</Text></Pressable>
      </View>
    );
  }

  const capture = async () => {
    await camera.current?.takePictureAsync({ quality: 0.4 });
    setReviewing(true);
  };

  const confirm = () => router.replace({ pathname: "/add", params: { odometer, price, litres } });

  return (
    <View style={{ backgroundColor: "#000", flex: 1 }}>
      <CameraView ref={camera} style={{ flex: 1 }} />
      <SafeAreaView style={{ alignItems: "center", bottom: 0, justifyContent: "space-between", left: 0, paddingVertical: 30, position: "absolute", right: 0, top: 0 }}>
        <Text style={{ color: "rgba(255,255,255,0.65)", fontFamily: theme.fonts.regular, fontSize: 10, letterSpacing: 2 }}>ALIGN RECEIPT OR ODOMETER</Text>
        <View style={{ borderColor: theme.colors.accent, borderRadius: 10, borderWidth: 1.5, height: 160, width: 260 }} />
        <Pressable onPress={capture} style={{ backgroundColor: theme.colors.text, borderColor: "rgba(255,255,255,0.45)", borderRadius: 34, borderWidth: 7, height: 68, width: 68 }} />
      </SafeAreaView>
      {reviewing && (
        <KeyboardAwareScrollView
          contentContainerStyle={{ backgroundColor: theme.colors.panel, borderTopLeftRadius: 24, borderTopRightRadius: 24, gap: 18, padding: 22 }}
          enableOnAndroid
          extraHeight={120}
          extraScrollHeight={80}
          keyboardOpeningTime={0}
          keyboardShouldPersistTaps="handled"
          style={{ bottom: 0, left: 0, position: "absolute", right: 0 }}
        >
          <Text style={{ color: theme.colors.text, fontFamily: theme.fonts.display, fontSize: 25, letterSpacing: 3 }}>REVIEW SCAN</Text>
          <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, fontSize: 10 }}>Enter or correct the values visible in the captured image.</Text>
          <FormField
            ref={odometerInputRef}
            blurOnSubmit={false}
            keyboardType="numeric"
            label="Odometer reading"
            onChangeText={setOdometer}
            onSubmitEditing={() => priceInputRef.current?.focus()}
            returnKeyType="next"
            value={odometer}
          />
          <FormField
            ref={priceInputRef}
            blurOnSubmit={false}
            keyboardType="decimal-pad"
            label="Price per litre"
            onChangeText={setPrice}
            onSubmitEditing={() => litresInputRef.current?.focus()}
            returnKeyType="next"
            value={price}
          />
          <FormField
            ref={litresInputRef}
            keyboardType="decimal-pad"
            label="Litres"
            onChangeText={setLitres}
            onSubmitEditing={confirm}
            returnKeyType="done"
            value={litres}
          />
          <Pressable onPress={confirm} style={({ pressed }) => ({ backgroundColor: theme.colors.chrome, borderRadius: 14, opacity: pressed ? 0.86 : 1, padding: 16, transform: [{ scale: pressed ? 0.99 : 1 }] })}><Text style={{ color: "#000000", fontFamily: theme.fonts.display, fontSize: 16, letterSpacing: 3, textAlign: "center" }}>CONFIRM & CONTINUE</Text></Pressable>
          <Pressable onPress={() => setReviewing(false)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}><Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.light, textAlign: "center" }}>Re-scan</Text></Pressable>
        </KeyboardAwareScrollView>
      )}
    </View>
  );
}
