import React from "react";
import { Pressable } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { ATECH_COLORS } from "@atech/shared";
import { Activity, Clock, MapPin, Route, Share2, Trophy } from "lucide-react-native";

export default function TabsLayout(): React.JSX.Element {
  const router = useRouter();
  const palette = ATECH_COLORS.dark;

  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: palette.background,
          borderBottomColor: palette.border,
          borderBottomWidth: 1
        },
        headerTitleStyle: {
          color: palette.textPrimary,
          fontWeight: "700",
          letterSpacing: 0.6
        },
        headerRight: () => (
          <Pressable
            onPress={() => router.push("/profile")}
            style={{ marginRight: 16, padding: 6 }}
            accessibilityLabel="Open Medals and Profile"
          >
            <Trophy color={palette.amber} size={22} />
          </Pressable>
        ),
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6
        },
        tabBarActiveTintColor: palette.emerald,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600"
        }
      }}
    >
      <Tabs.Screen
        name="feed"
        options={{
          title: "Feed",
          headerTitle: "ACTIVITY FEED",
          tabBarIcon: ({ color, size }) => <Activity color={color} size={size} />
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: "Map",
          headerTitle: "LIVE TRACK",
          tabBarIcon: ({ color, size }) => <MapPin color={color} size={size} />
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          headerTitle: "RUN HISTORY",
          tabBarIcon: ({ color, size }) => <Clock color={color} size={size} />
        }}
      />
      <Tabs.Screen
        name="roads"
        options={{
          title: "Roads",
          headerTitle: "ROADS LOGGED",
          tabBarIcon: ({ color, size }) => <Route color={color} size={size} />
        }}
      />
      <Tabs.Screen
        name="share"
        options={{
          title: "Share",
          headerTitle: "WEB & SOCIAL",
          tabBarIcon: ({ color, size }) => <Share2 color={color} size={size} />
        }}
      />
    </Tabs>
  );
}
