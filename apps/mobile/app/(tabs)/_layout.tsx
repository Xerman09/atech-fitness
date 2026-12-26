import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { ATECH_COLORS } from "@atech/shared";
import { Activity, Clock, MapPin, Route, Share2, Trophy } from "lucide-react-native";

const palette = ATECH_COLORS.dark;

const TAB_CONFIG: Record<string, { label: string; Icon: typeof Activity }> = {
  feed: { label: "Home", Icon: Activity },
  map: { label: "Track", Icon: MapPin },
  history: { label: "History", Icon: Clock },
  roads: { label: "Roads", Icon: Route },
  share: { label: "Share", Icon: Share2 }
};

function CustomTabBar({ state, navigation }: BottomTabBarProps): React.JSX.Element {
  return (
    <View style={styles.tabBarOuter}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const cfg = TAB_CONFIG[route.name] ?? { label: route.name, Icon: Activity };
        const IconComp = cfg.Icon;

        return (
          <Pressable
            key={route.key}
            onPress={() => {
              if (!focused) {
                navigation.navigate(route.name);
              }
            }}
            style={styles.tabItem}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={cfg.label}
          >
            <View style={[styles.iconPill, focused && styles.iconPillActive]}>
              <IconComp
                color={focused ? palette.emerald : palette.textMuted}
                size={19}
                strokeWidth={focused ? 2.2 : 1.8}
              />
            </View>
            <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{cfg.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout(): React.JSX.Element {
  const router = useRouter();

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerStyle: {
          backgroundColor: palette.background,
          borderBottomColor: "rgba(148, 163, 184, 0.08)",
          borderBottomWidth: 1
        },
        headerTitleAlign: "left",
        headerTitleStyle: {
          color: palette.textPrimary,
          fontSize: 19,
          fontWeight: "700",
          letterSpacing: -0.4
        },
        headerRight: () => (
          <Pressable
            onPress={() => router.push("/profile")}
            style={styles.profileBtn}
            accessibilityLabel="Open Athlete Profile and Medals"
          >
            <Trophy color={palette.amber} size={16} />
          </Pressable>
        )
      }}
    >
      <Tabs.Screen name="feed" options={{ title: "Home", headerTitle: "Your Activity" }} />
      <Tabs.Screen name="map" options={{ title: "Track", headerShown: false }} />
      <Tabs.Screen name="history" options={{ title: "History", headerTitle: "Walks & Runs" }} />
      <Tabs.Screen name="roads" options={{ title: "Roads", headerTitle: "Roads" }} />
      <Tabs.Screen name="share" options={{ title: "Share", headerTitle: "Share Studio" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  profileBtn: {
    marginRight: 18,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(30, 41, 59, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)",
    alignItems: "center",
    justifyContent: "center"
  },
  tabBarOuter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#0B1120",
    borderTopWidth: 1,
    borderTopColor: "rgba(148, 163, 184, 0.10)",
    paddingTop: 8,
    paddingBottom: 12,
    paddingHorizontal: 8
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4
  },
  iconPill: {
    width: 40,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center"
  },
  iconPillActive: {
    backgroundColor: "rgba(16, 185, 129, 0.14)"
  },
  tabLabel: {
    color: palette.textMuted,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.2
  },
  tabLabelActive: {
    color: palette.textPrimary
  }
});
