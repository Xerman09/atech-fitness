import React, { useEffect } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { BadgeUnlockModal } from "../src/components/BadgeUnlockModal";
import { LaunchSplash } from "../src/components/LaunchSplash";
import { LocalDataProvider } from "../src/store/LocalDataContext";
import { ThemeProvider, useMobileTheme } from "../src/theme/ThemeContext";

function RootNavigator(): React.JSX.Element {
  const { isDark, palette, hairline, webBackdropBg } = useMobileTheme();

  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      const styleId = "atech-mobile-web-polish";
      let style = document.getElementById(styleId) as HTMLStyleElement | null;
      if (!style) {
        style = document.createElement("style");
        style.id = styleId;
        document.head.appendChild(style);
      }
      style.textContent = `
        * { scrollbar-width: none; -ms-overflow-style: none; }
        *::-webkit-scrollbar { display: none; }
        body { background: ${webBackdropBg}; overflow: hidden; }
      `;
    }
  }, [webBackdropBg]);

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
          title: "Profile & Local Data",
          presentation: "modal"
        }}
      />
      <Stack.Screen
        name="sync"
        options={{
          title: "Cloud Sync",
          presentation: "modal"
        }}
      />
      <Stack.Screen
        name="goals"
        options={{
          title: "Set Goals",
          presentation: "modal"
        }}
      />
      <Stack.Screen
        name="achievements"
        options={{
          title: "Achievements & XP",
          presentation: "modal"
        }}
      />
    </Stack>
  );

  if (Platform.OS === "web") {
    return (
      <View style={[styles.webBackdrop, { backgroundColor: webBackdropBg }]}>
        <StatusBar style={isDark ? "light" : "dark"} backgroundColor={palette.background} />
        <View
          style={[
            styles.phoneFrame,
            { backgroundColor: palette.background, borderColor: hairline }
          ]}
        >
          {stack}
          <BadgeUnlockModal />
          <LaunchSplash />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style={isDark ? "light" : "dark"} backgroundColor={palette.background} />
      {stack}
      <BadgeUnlockModal />
      <LaunchSplash />
    </View>
  );
}

export default function RootLayout(): React.JSX.Element {
  return (
    <ThemeProvider>
      <LocalDataProvider>
        <RootNavigator />
      </LocalDataProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  webBackdrop: {
    flex: 1,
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
    borderRadius: 32,
    borderWidth: 1,
    overflow: "hidden"
  }
});
