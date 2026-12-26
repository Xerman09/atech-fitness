import React from "react";
import { ScrollView, Text, View } from "react-native";
import { formatDistance, formatDuration, formatPace } from "@atech/shared";
import { sharedMobileStyles, darkPalette } from "../../src/theme/styles";

export default function FeedTabScreen(): React.JSX.Element {
  return (
    <ScrollView style={sharedMobileStyles.screen} contentContainerStyle={sharedMobileStyles.contentPadding}>
      <View style={sharedMobileStyles.card}>
        <Text style={{ color: darkPalette.emerald, fontSize: 12, fontWeight: "700" }}>
          BAGUIO CITY • VERIFIED RUN
        </Text>
        <Text style={[sharedMobileStyles.sectionTitle, { marginTop: 4 }]}>
          Baguio Virtual 21K — Session Rd Loop
        </Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 14 }}>
          <View>
            <Text style={sharedMobileStyles.metricLabel}>Distance</Text>
            <Text style={sharedMobileStyles.metricValue}>{formatDistance(21120)}</Text>
          </View>
          <View>
            <Text style={sharedMobileStyles.metricLabel}>Pace</Text>
            <Text style={sharedMobileStyles.metricValue}>{formatPace(324)}</Text>
          </View>
          <View>
            <Text style={sharedMobileStyles.metricLabel}>Time</Text>
            <Text style={sharedMobileStyles.metricValue}>{formatDuration(6848)}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
