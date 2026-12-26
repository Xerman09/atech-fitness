import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ATECH_COLORS } from "@atech/shared";

const palette = ATECH_COLORS.dark;

export default function RootLayout(): React.JSX.Element {
  const stack = (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: palette.background },
        headerTintColor: palette.textPrimary,
        headerTitleStyle: { fontWeight: "600", fontSize: 17 },
        contentStyle: { backgroundColor: palette.background },
        headerShadowVisible: false
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="profile"
        options={{
          title: "Athlete Profile",
          presentation: "modal"
        }}
      />
    </Stack>
  );

  if (Platform.OS === "web") {
    return (
      <View style={styles.webBackdrop}>
        <StatusBar style="light" backgroundColor={palette.background} />
        <View style={styles.phoneFrame}>{stack}</View>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" backgroundColor={palette.background} />
      {stack}
    </>
  );
}

const styles = StyleSheet.create({
  webBackdrop: {
    flex: 1,
    backgroundColor: "#070B14",
    alignItems: "center",
    justifyContent: "center"
  },
  phoneFrame: {
    flex: 1,
    width: "100%",
    maxWidth: 430,
    backgroundColor: palette.background,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)",
    overflow: "hidden"
  }
});
