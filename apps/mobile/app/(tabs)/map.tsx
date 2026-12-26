import React from "react";
import { Text, View } from "react-native";
import { sharedMobileStyles, darkPalette } from "../../src/theme/styles";

export default function MapTabScreen(): React.JSX.Element {
  return (
    <View style={[sharedMobileStyles.screen, sharedMobileStyles.contentPadding]}>
      <View style={sharedMobileStyles.card}>
        <Text style={{ color: darkPalette.emerald, fontSize: 12, fontWeight: "700" }}>
          GPS LOCK READY
        </Text>
        <Text style={[sharedMobileStyles.sectionTitle, { marginTop: 6 }]}>
          Live Vector Map &amp; Telemetry HUD
        </Text>
        <Text style={[sharedMobileStyles.mutedText, { marginTop: 6 }]}>
          MapLibre dark-slate canvas and 1Hz online-first GPS tracking initialize here.
        </Text>
      </View>
    </View>
  );
}
