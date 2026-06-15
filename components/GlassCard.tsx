import { PropsWithChildren } from "react";
import { View, ViewProps } from "react-native";

import { theme } from "@/constants/theme";

export function GlassCard({ children, style, ...props }: PropsWithChildren<ViewProps>) {
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.cardBorder,
          borderRadius: theme.radii.card,
          borderWidth: 0.5,
          overflow: "hidden",
          padding: theme.spacing.lg,
          ...theme.shadow,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}
