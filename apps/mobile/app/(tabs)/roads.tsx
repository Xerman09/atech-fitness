import React from "react";
import { ScrollView, Text, View } from "react-native";
import { sharedMobileStyles, darkPalette } from "../../src/theme/styles";

export default function RoadsTabScreen(): React.JSX.Element {
  return (
    <ScrollView style={sharedMobileStyles.screen} contentContainerStyle={sharedMobileStyles.contentPadding}>
      <View style={sharedMobileStyles.card}>
        <Text style={{ color: darkPalette.amber, fontSize: 12, fontWeight: "700" }}>
          PERSONAL HEATMAP &amp; ROAD VAULT
        </Text>
        <Text style={[sharedMobileStyles.sectionTitle, { marginTop: 6 }]}>
          Roads Logged
        </Text>
        <Text style={[sharedMobileStyles.mutedText, { marginTop: 6 }]}>
          Search every street, trail, barangay, and city traversed across your lifetime runs.
        </Text>
      </View>
    </ScrollView>
  );
}
