import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ATECH_COLORS } from "@atech/shared";

export default function RootLayout(): React.JSX.Element {
  return (
    <>
      <StatusBar style="light" backgroundColor={ATECH_COLORS.dark.background} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: ATECH_COLORS.dark.background },
          headerTintColor: ATECH_COLORS.dark.textPrimary,
          contentStyle: { backgroundColor: ATECH_COLORS.dark.background },
          headerShadowVisible: false
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="profile"
          options={{
            title: "Medals & Profile",
            presentation: "modal"
          }}
        />
      </Stack>
    </>
  );
}
