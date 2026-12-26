import React, { useEffect } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ATECH_COLORS } from "@atech/shared";

const palette = ATECH_COLORS.dark;

export default function RootLayout(): React.JSX.Element {
  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      const styleId = "atech-mobile-web-polish";
      if (!document.getElementById(styleId)) {
        const style = document.createElement("style");
        style.id = styleId;
        style.textContent = `
          * { scrollbar-width: none; -ms-overflow-style: none; }
          *::-webkit-scrollbar { display: none; }
          body { background: #050811; overflow: hidden; }
        `;
        document.head.appendChild(style);
      }
    }
  }, []);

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
        name="activity/[slug]"
        options={{
          title: "Activity Detail",
          headerBackTitle: "Back"
        }}
      />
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
    backgroundColor: "#050811",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 12
  },
  phoneFrame: {
    flex: 1,
    width: "100%",
    maxWidth: 420,
    maxHeight: 860,
    backgroundColor: palette.background,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.16)",
    overflow: "hidden"
  }
});
