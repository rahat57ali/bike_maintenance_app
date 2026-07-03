import { PropsWithChildren } from "react";
import { View, ViewProps } from "react-native";

import { theme } from "@/constants/theme";

export function GlassCard({ children, style, ...props }: PropsWithChildren<ViewProps>) {
  return (
    <View
      style={[
        {
          ...theme.styles.glassCard,
          borderRadius: theme.radii.card,
          overflow: "hidden",
          padding: theme.spacing.lg,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}
