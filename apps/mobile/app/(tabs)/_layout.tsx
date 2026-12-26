import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { ATECH_COLORS } from "@atech/shared";
import {
  Clock,
  Disc,
  Home,
  Map,
  Share2,
  Trophy,
  User
} from "lucide-react-native";

const palette = ATECH_COLORS.dark;

const TAB_CONFIG: Record<string, { label: string; Icon: typeof Home; isCenterRecord?: boolean }> = {
  feed: { label: "Home", Icon: Home },
  roads: { label: "Maps", Icon: Map },
  map: { label: "Record", Icon: Disc, isCenterRecord: true },
  history: { label: "History", Icon: Clock },
  share: { label: "Share", Icon: Share2 }
};

function StravaTabBar({ state, navigation }: BottomTabBarProps): React.JSX.Element {
  return (
    <View style={styles.tabBarOuter}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const cfg = TAB_CONFIG[route.name] ?? { label: route.name, Icon: Home };
        const IconComp = cfg.Icon;

        if (cfg.isCenterRecord) {
          return (
            <Pressable
              key={route.key}
              onPress={() => navigation.navigate(route.name)}
              style={styles.tabItem}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel="Record Activity"
            >
              <View style={[styles.recordCircle, focused && styles.recordCircleActive]}>
                <View style={styles.recordInnerDot} />
              </View>
              <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{cfg.label}</Text>
            </Pressable>
          );
        }

        return (
          <Pressable
            key={route.key}
            onPress={() => {
              if (!focused) navigation.navigate(route.name);
            }}
            style={styles.tabItem}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={cfg.label}
          >
            <IconComp
              color={focused ? palette.emerald : palette.textMuted}
              size={21}
              strokeWidth={focused ? 2.2 : 1.7}
            />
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
      tabBar={(props) => <StravaTabBar {...props} />}
      screenOptions={{
        headerStyle: {
          backgroundColor: palette.background,
          borderBottomColor: "rgba(148, 163, 184, 0.10)",
          borderBottomWidth: 1
        },
        headerTitleAlign: "left",
        headerTitleStyle: {
          color: palette.textPrimary,
          fontSize: 20,
          fontWeight: "700",
          letterSpacing: -0.4
        },
        headerRight: () => (
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => router.push("/profile")}
              style={styles.headerIconBtn}
              accessibilityLabel="Medals and Challenges"
            >
              <Trophy color={palette.amber} size={17} />
            </Pressable>
            <Pressable
              onPress={() => router.push("/profile")}
              style={styles.avatarBtn}
              accessibilityLabel="Athlete Profile"
            >
              <User color={palette.textPrimary} size={15} />
            </Pressable>
          </View>
        )
      }}
    >
      <Tabs.Screen name="feed" options={{ title: "Home", headerTitle: "Home" }} />
      <Tabs.Screen name="roads" options={{ title: "Maps", headerTitle: "Maps & Roads" }} />
      <Tabs.Screen name="map" options={{ title: "Record", headerShown: false }} />
      <Tabs.Screen name="history" options={{ title: "History", headerTitle: "Your Log" }} />
      <Tabs.Screen name="share" options={{ title: "Share", headerTitle: "Share Studio" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginRight: 16
  },
  headerIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.22)",
    alignItems: "center",
    justifyContent: "center"
  },
  tabBarOuter: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    backgroundColor: "#0B1120",
    borderTopWidth: 1,
    borderTopColor: "rgba(148, 163, 184, 0.12)",
    paddingTop: 8,
    paddingBottom: 11,
    paddingHorizontal: 6
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4
  },
  recordCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: palette.emerald,
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    alignItems: "center",
    justifyContent: "center"
  },
  recordCircleActive: {
    backgroundColor: palette.emerald
  },
  recordInnerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: palette.emerald
  },
  tabLabel: {
    color: palette.textMuted,
    fontSize: 10,
    fontWeight: "600"
  },
  tabLabelActive: {
    color: palette.emerald
  }
});
