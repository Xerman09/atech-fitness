import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { ATECH_TYPOGRAPHY } from "@atech/shared";
import { Check, Target } from "lucide-react-native";
import { useLocalData } from "../src/store/LocalDataContext";
import { useMobileTheme } from "../src/theme/ThemeContext";

const DISTANCE_PRESETS = [10, 25, 42, 50];
const STEPS_PRESETS = [5000, 8000, 10000, 15000];
const SESSION_PRESETS = [3, 4, 5, 7];

export default function GoalsModalScreen(): React.JSX.Element {
  const router = useRouter();
  const { isDark, palette, cardBg, chipBg, hairline } = useMobileTheme();
  const { goals, updateLocalGoals } = useLocalData();

  const [distanceInput, setDistanceInput] = useState(String(goals.weeklyDistanceKm));
  const [stepsInput, setStepsInput] = useState(String(goals.dailySteps));
  const [sessionsInput, setSessionsInput] = useState(String(goals.weeklyActivities));
  const [error, setError] = useState<string | null>(null);

  const accent = isDark ? palette.emerald : "#059669";

  const handleSave = () => {
    const parsedDist = Number(distanceInput.replace(/,/g, ""));
    const parsedSteps = Number(stepsInput.replace(/,/g, ""));
    const parsedSessions = Number(sessionsInput.replace(/,/g, ""));

    if (!Number.isFinite(parsedDist) || parsedDist <= 0 || parsedDist > 500) {
      setError("Enter a weekly distance goal between 1 and 500 km.");
      return;
    }
    if (!Number.isFinite(parsedSteps) || parsedSteps < 500 || parsedSteps > 100000) {
      setError("Enter a daily steps goal between 500 and 100,000.");
      return;
    }
    if (!Number.isFinite(parsedSessions) || parsedSessions < 1 || parsedSessions > 21) {
      setError("Enter a weekly sessions goal between 1 and 21.");
      return;
    }

    setError(null);
    updateLocalGoals({
      weeklyDistanceKm: parsedDist,
      dailySteps: parsedSteps,
      weeklyActivities: parsedSessions
    });
    router.back();
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: cardBg }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.headerBlock}>
        <View style={[styles.iconWrap, { backgroundColor: chipBg, borderColor: hairline }]}>
          <Target color={accent} size={20} strokeWidth={1.8} />
        </View>
        <Text style={[styles.title, { color: palette.textPrimary }]}>Personal Goals</Text>
        <Text style={[styles.subtitle, { color: palette.textMuted }]}>
          Set your own weekly distance, daily steps, and session targets. Saved locally on this
          device.
        </Text>
      </View>

      {error && (
        <View style={[styles.errorBox, { borderColor: palette.sos }]}>
          <Text style={[styles.errorText, { color: palette.sos }]}>{error}</Text>
        </View>
      )}

      {/* Weekly Distance Goal */}
      <View style={[styles.section, { borderBottomColor: hairline }]}>
        <Text style={[styles.fieldLabel, { color: palette.textPrimary }]}>
          Weekly Distance (km)
        </Text>
        <TextInput
          value={distanceInput}
          onChangeText={setDistanceInput}
          keyboardType="decimal-pad"
          placeholder="25"
          placeholderTextColor={palette.textMuted}
          style={[
            styles.input,
            { backgroundColor: chipBg, borderColor: hairline, color: palette.textPrimary }
          ]}
          accessibilityLabel="Weekly Distance Goal in kilometers"
        />
        <View style={styles.presetRow}>
          {DISTANCE_PRESETS.map((val) => {
            const active = Number(distanceInput) === val;
            return (
              <Pressable
                key={val}
                onPress={() => setDistanceInput(String(val))}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: active ? accent : chipBg,
                    borderColor: active ? accent : hairline
                  }
                ]}
              >
                <Text
                  style={[
                    styles.presetText,
                    { color: active ? "#FFFFFF" : palette.textSecondary }
                  ]}
                >
                  {val} km
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Daily Steps Goal */}
      <View style={[styles.section, { borderBottomColor: hairline }]}>
        <Text style={[styles.fieldLabel, { color: palette.textPrimary }]}>Daily Steps</Text>
        <TextInput
          value={stepsInput}
          onChangeText={setStepsInput}
          keyboardType="number-pad"
          placeholder="8000"
          placeholderTextColor={palette.textMuted}
          style={[
            styles.input,
            { backgroundColor: chipBg, borderColor: hairline, color: palette.textPrimary }
          ]}
          accessibilityLabel="Daily Steps Goal"
        />
        <View style={styles.presetRow}>
          {STEPS_PRESETS.map((val) => {
            const active = Number(stepsInput) === val;
            return (
              <Pressable
                key={val}
                onPress={() => setStepsInput(String(val))}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: active ? accent : chipBg,
                    borderColor: active ? accent : hairline
                  }
                ]}
              >
                <Text
                  style={[
                    styles.presetText,
                    { color: active ? "#FFFFFF" : palette.textSecondary }
                  ]}
                >
                  {val.toLocaleString()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Weekly Activities Goal */}
      <View style={[styles.section, { borderBottomWidth: 0 }]}>
        <Text style={[styles.fieldLabel, { color: palette.textPrimary }]}>
          Weekly Activities
        </Text>
        <TextInput
          value={sessionsInput}
          onChangeText={setSessionsInput}
          keyboardType="number-pad"
          placeholder="4"
          placeholderTextColor={palette.textMuted}
          style={[
            styles.input,
            { backgroundColor: chipBg, borderColor: hairline, color: palette.textPrimary }
          ]}
          accessibilityLabel="Weekly Activities Goal"
        />
        <View style={styles.presetRow}>
          {SESSION_PRESETS.map((val) => {
            const active = Number(sessionsInput) === val;
            return (
              <Pressable
                key={val}
                onPress={() => setSessionsInput(String(val))}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: active ? accent : chipBg,
                    borderColor: active ? accent : hairline
                  }
                ]}
              >
                <Text
                  style={[
                    styles.presetText,
                    { color: active ? "#FFFFFF" : palette.textSecondary }
                  ]}
                >
                  {val} / wk
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable onPress={handleSave} style={[styles.saveBtn, { backgroundColor: accent }]}>
        <Check color="#FFFFFF" size={16} strokeWidth={2.3} />
        <Text style={styles.saveBtnText}>Save Goals</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 22
  },
  headerBlock: {
    marginBottom: 20
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    letterSpacing: -0.3
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14
  },
  errorText: {
    fontSize: 12,
    fontWeight: "500"
  },
  section: {
    paddingVertical: 16,
    borderBottomWidth: 1
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8
  },
  input: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 16,
    fontWeight: "600",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10
  },
  presetChip: {
    flex: 1,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  presetText: {
    fontSize: 12,
    fontWeight: "500",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  saveBtn: {
    height: 46,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12
  },
  saveBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600"
  }
});
