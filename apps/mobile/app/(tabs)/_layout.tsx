import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Clock, Disc, Home, Map, Moon, Share2, Sun, User } from "lucide-react-native";
import { BrandMark } from "../../src/components/BrandMark";
import { useMobileTheme } from "../../src/theme/ThemeContext";

const TAB_CONFIG: Record<string, { label: string; Icon: typeof Home; isCenterRecord?: boolean }> = {
  feed: { label: "Home", Icon: Home },
  roads: { label: "Maps", Icon: Map },
  map: { label: "Record", Icon: Disc, isCenterRecord: true },
  history: { label: "History", Icon: Clock },
  share: { label: "Share", Icon: Share2 }
};

function StravaTabBar({ state, navigation }: BottomTabBarProps): React.JSX.Element {
  const { isDark, palette, tabBarBg, hairline } = useMobileTheme();
  const activeColor = isDark ? "#F8FAFC" : "#111827";
  const inactiveColor = isDark ? "#64748B" : "#6B7280";

  return (
    <View style={[styles.tabBarOuter, { backgroundColor: tabBarBg, borderTopColor: hairline }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const cfg = TAB_CONFIG[route.name] ?? { label: route.name, Icon: Home };
        const IconComp = cfg.Icon;
        const tint = focused ? (cfg.isCenterRecord ? palette.emerald : activeColor) : inactiveColor;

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
              <View
                style={[
                  styles.recordCircle,
                  { borderColor: tint }
                ]}
              >
                {focused && (
                  <View style={[styles.recordInnerDot, { backgroundColor: tint }]} />
                )}
              </View>
              <Text style={[styles.tabLabel, { color: tint }]}>{cfg.label}</Text>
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
            <IconComp color={tint} size={20} strokeWidth={focused ? 2.1 : 1.6} />
            <Text style={[styles.tabLabel, { color: tint }]}>{cfg.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout(): React.JSX.Element {
  const router = useRouter();
  const { isDark, palette, cardBg, hairline, toggleTheme } = useMobileTheme();

  return (
    <Tabs
      tabBar={(props) => <StravaTabBar {...props} />}
      screenOptions={{
        headerStyle: {
          backgroundColor: cardBg,
          borderBottomColor: hairline,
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
          <View style={styles.headerActions}>
            <Pressable
              onPress={toggleTheme}
              style={styles.headerIconBtn}
              accessibilityLabel={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? (
                <Sun color={palette.textSecondary} size={18} strokeWidth={1.7} />
              ) : (
                <Moon color={palette.textSecondary} size={18} strokeWidth={1.7} />
              )}
            </Pressable>
            <Pressable
              onPress={() => router.push("/profile")}
              style={styles.headerIconBtn}
              accessibilityLabel="Athlete Profile"
            >
              <User color={palette.textSecondary} size={18} strokeWidth={1.7} />
            </Pressable>
          </View>
        )
      }}
    >
      <Tabs.Screen
        name="feed"
        options={{
          title: "Home",
          headerTitle: () => (
            <View style={styles.brandHeaderRow}>
              <BrandMark size={26} />
              <Text style={[styles.brandHeaderTitle, { color: palette.textPrimary }]}>Home</Text>
            </View>
          )
        }}
      />
      <Tabs.Screen name="roads" options={{ title: "Maps", headerTitle: "Maps" }} />
      <Tabs.Screen name="map" options={{ title: "Record", headerShown: false }} />
      <Tabs.Screen name="history" options={{ title: "History", headerTitle: "History" }} />
      <Tabs.Screen name="share" options={{ title: "Share", headerTitle: "Share" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  brandHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  brandHeaderTitle: {
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.3
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginRight: 12
  },
  headerIconBtn: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center"
  },
  tabBarOuter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: 10,
    paddingHorizontal: 6
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4
  },
  recordCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.8,
    alignItems: "center",
    justifyContent: "center"
  },
  recordInnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "500"
  }
});
