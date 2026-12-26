import React from "react";
import { ScrollView, Text, View } from "react-native";
import { sharedMobileStyles } from "../../src/theme/styles";

export default function HistoryTabScreen(): React.JSX.Element {
  return (
    <ScrollView style={sharedMobileStyles.screen} contentContainerStyle={sharedMobileStyles.contentPadding}>
      <View style={sharedMobileStyles.card}>
        <Text style={sharedMobileStyles.sectionTitle}>Activity History</Text>
        <Text style={[sharedMobileStyles.mutedText, { marginTop: 6 }]}>
          Filter your runs by All, 21K, By Road, or Saved with embedded dark mini-maps.
        </Text>
      </View>
    </ScrollView>
  );
}
