import { Text, TextInput, TextInputProps, View } from "react-native";

import { theme } from "@/constants/theme";

export function FormField({ label, style, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 7 }}>
      <Text style={{ color: theme.colors.secondary, fontFamily: theme.fonts.regular, fontSize: 9, letterSpacing: 2.2 }}>{label.toUpperCase()}</Text>
      <TextInput
        placeholderTextColor={theme.colors.muted}
        selectionColor={theme.colors.accent}
        style={[
          {
            borderBottomColor: theme.colors.cardBorder,
            borderBottomWidth: 0.5,
            color: theme.colors.text,
            fontFamily: theme.fonts.light,
            fontSize: 25,
            paddingBottom: 10,
            paddingHorizontal: 0,
          },
          style,
        ]}
        {...props}
      />
    </View>
  );
}
