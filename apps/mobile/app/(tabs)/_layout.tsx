import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { ATECH_COLORS } from "@atech/shared";
import { Activity, Clock, MapPin, Route, Share2, Trophy } from "lucide-react-native";

const palette = ATECH_COLORS.dark;

export default function TabsLayout(): React.JSX.Element {
  const router = useRouter();

  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: palette.background,
          borderBottomColor: "rgba(148, 163, 184, 0.10)",
          borderBottomWidth: 1
        },
        headerTitleAlign: "left",
        headerTitleStyle: {
          color: palette.textPrimary,
          fontSize: 18,
          fontWeight: "600",
          letterSpacing: -0.3
        },
        headerRight: () => (
          <Pressable
            onPress={() => router.push("/profile")}
            style={styles.profileBtn}
            accessibilityLabel="Open Athlete Profile and Medals"
          >
            <Trophy color={palette.amber} size={17} />
          </Pressable>
        ),
        tabBarStyle: {
          backgroundColor: palette.background,
          borderTopColor: "rgba(148, 163, 184, 0.12)",
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 4
        },
        tabBarItemStyle: {
          paddingVertical: 2
        },
        tabBarActiveTintColor: palette.emerald,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          letterSpacing: 0.2,
          marginTop: 2
        }
      }}
    >
      <Tabs.Screen
        name="feed"
        options={{
          title: "Home",
          headerTitle: "Your Activity",
          tabBarIcon: ({ color }) => <Activity color={color} size={20} strokeWidth={2} />
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: "Track",
          headerTitle: "Live Track",
          headerShown: false,
          tabBarIcon: ({ color }) => <MapPin color={color} size={20} strokeWidth={2} />
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          headerTitle: "History",
          tabBarIcon: ({ color }) => <Clock color={color} size={20} strokeWidth={2} />
        }}
      />
      <Tabs.Screen
        name="roads"
        options={{
          title: "Roads",
          headerTitle: "Roads",
          tabBarIcon: ({ color }) => <Route color={color} size={20} strokeWidth={2} />
        }}
      />
      <Tabs.Screen
        name="share"
        options={{
          title: "Share",
          headerTitle: "Share",
          tabBarIcon: ({ color }) => <Share2 color={color} size={20} strokeWidth={2} />
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  profileBtn: {
    marginRight: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(30, 41, 59, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)",
    alignItems: "center",
    justifyContent: "center"
  }
});
