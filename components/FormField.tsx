import { forwardRef, useState } from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";
import { theme } from "@/constants/theme";

type FormFieldProps = TextInputProps & { label: string; error?: string; labelGap?: number };

export const FormField = forwardRef<TextInput, FormFieldProps>(({ label, labelGap = 8, style, editable = true, ...props }, ref) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ gap: labelGap, opacity: editable ? 1 : 0.65 }}>
      <Text style={{ color: "rgba(255,255,255,0.5)", fontFamily: "Inter_600SemiBold", fontSize: 11, fontWeight: "700", letterSpacing: 1.1, textTransform: "uppercase" }}>{label}</Text>
      <View
        style={{
          ...theme.styles.glassInput,
          borderColor: focused ? "rgba(232,213,176,0.4)" : "rgba(255,255,255,0.08)",
          borderRadius: 12,
          minHeight: props.multiline ? 120 : 48,
          paddingHorizontal: 16,
          paddingVertical: props.multiline ? 14 : 0,
          justifyContent: props.multiline ? "flex-start" : "center",
        }}
      >
        <TextInput
          {...props}
          ref={ref}
          editable={editable}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          placeholderTextColor="rgba(255,255,255,0.25)"
          selectionColor="#e8d5b0"
          style={[
            {
              color: "#FFFFFF",
              fontFamily: "Inter_400Regular",
              fontSize: 15,
              paddingHorizontal: 0,
              paddingVertical: 0,
              textAlignVertical: props.multiline ? "top" : "center",
            },
            style,
          ]}
        />
      </View>
    </View>
  );
});

FormField.displayName = "FormField";
