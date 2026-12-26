import React from "react";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import { ATECH_SPEC_VERSION } from "@atech/shared";

export default function MobileBootstrapScreen(): React.JSX.Element {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.kicker}>ATECH FITNESS</Text>
        <Text style={styles.title}>Mobile Foundation Ready</Text>
        <Text style={styles.subtitle}>Spec {ATECH_SPEC_VERSION}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
    padding: 24
  },
  card: {
    width: "100%",
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 20
  },
  kicker: {
    color: "#10B981",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5
  },
  title: {
    color: "#F8FAFC",
    fontSize: 22,
    fontWeight: "700",
    marginTop: 8
  },
  subtitle: {
    color: "#94A3B8",
    fontSize: 14,
    marginTop: 4
  }
});
