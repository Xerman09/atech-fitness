import React from "react";
import { ScrollView, Text, View } from "react-native";
import { sharedMobileStyles, darkPalette } from "../../src/theme/styles";

export default function ShareTabScreen(): React.JSX.Element {
  return (
    <ScrollView style={sharedMobileStyles.screen} contentContainerStyle={sharedMobileStyles.contentPadding}>
      <View style={sharedMobileStyles.card}>
        <Text style={{ color: darkPalette.cyan, fontSize: 12, fontWeight: "700" }}>
          ZERO-LOGIN WEB LINK &amp; SOCIAL STUDIO
        </Text>
        <Text style={[sharedMobileStyles.sectionTitle, { marginTop: 6 }]}>
          Share Studio
        </Text>
        <Text style={[sharedMobileStyles.mutedText, { marginTop: 6 }]}>
          Generate transparent PNG route overlays, 9:16 finisher cards, and public web links.
        </Text>
      </View>
    </ScrollView>
  );
}
