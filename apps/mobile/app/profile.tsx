import React from "react";
import { ScrollView, Text, View } from "react-native";
import { Shield, Trophy, Footprints } from "lucide-react-native";
import { sharedMobileStyles, darkPalette } from "../src/theme/styles";

export default function ProfileModalScreen(): React.JSX.Element {
  return (
    <ScrollView style={sharedMobileStyles.screen} contentContainerStyle={sharedMobileStyles.contentPadding}>
      <View style={sharedMobileStyles.card}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Trophy color={darkPalette.amber} size={20} />
          <Text style={sharedMobileStyles.sectionTitle}>3D Digital Medal Shelf &amp; Virtual Races</Text>
        </View>
        <Text style={[sharedMobileStyles.mutedText, { marginTop: 6 }]}>
          View unlocked virtual marathon medals, active e-Bibs, and fulfillment tracking.
        </Text>
      </View>

      <View style={sharedMobileStyles.card}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Shield color={darkPalette.emerald} size={20} />
          <Text style={sharedMobileStyles.sectionTitle}>Privacy Zones (200m - 1000m)</Text>
        </View>
        <Text style={[sharedMobileStyles.mutedText, { marginTop: 6 }]}>
          Start and end coordinates inside Home or Office zones are automatically masked.
        </Text>
      </View>

      <View style={sharedMobileStyles.card}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Footprints color={darkPalette.cyan} size={20} />
          <Text style={sharedMobileStyles.sectionTitle}>Shoe &amp; Gear Rotation Tracker</Text>
        </View>
        <Text style={[sharedMobileStyles.mutedText, { marginTop: 6 }]}>
          Track shoe mileage with automated 500-800 km replacement alerts.
        </Text>
      </View>
    </ScrollView>
  );
}
