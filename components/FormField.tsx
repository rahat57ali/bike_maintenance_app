import { forwardRef, useState } from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";

import { theme } from "@/constants/theme";

type FormFieldProps = TextInputProps & { label: string };

export const FormField = forwardRef<TextInput, FormFieldProps>(({ label, style, ...props }, ref) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: focused ? theme.colors.text : theme.colors.secondary, fontFamily: theme.fonts.semibold, fontSize: 10, letterSpacing: 1.6 }}>{label.toUpperCase()}</Text>
      <View
        style={{
          backgroundColor: focused ? "#1A1A1A" : "#141414",
          borderColor: focused ? theme.colors.cardBorderStrong : theme.colors.cardBorder,
          borderRadius: 16,
          borderWidth: 1,
          minHeight: props.multiline ? 104 : 58,
          paddingHorizontal: 15,
          paddingVertical: props.multiline ? 12 : 0,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: focused ? 0.34 : 0.18,
          shadowRadius: focused ? 12 : 8,
        }}
      >
        <TextInput
          {...props}
          ref={ref}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          placeholderTextColor="rgba(142,142,147,0.72)"
          selectionColor={theme.colors.text}
          style={[
            {
              color: theme.colors.text,
              fontFamily: theme.fonts.regular,
              fontSize: 18,
              lineHeight: 24,
              minHeight: props.multiline ? 78 : 56,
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
