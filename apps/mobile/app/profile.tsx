import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { ATECH_SPACING, ATECH_TYPOGRAPHY, formatDistance } from "@atech/shared";
import { Award, ChevronRight, Cloud, HardDrive, Shield, Target } from "lucide-react-native";
import { useLocalData } from "../src/store/LocalDataContext";
import { useMobileTheme } from "../src/theme/ThemeContext";

export default function ProfileModalScreen(): React.JSX.Element {
  const router = useRouter();
  const { isDark, palette, cardBg, chipBg, hairline } = useMobileTheme();
  const {
    profile,
    profileInitials,
    goals,
    activities,
    cloudAccount,
    unsyncedCount,
    weeklyDistanceM,
    todaySteps,
    gamification,
    updateLocalProfile
  } = useLocalData();

  const [nameInput, setNameInput] = useState(profile.displayName);
  const [cityInput, setCityInput] = useState(profile.city);
  const [savedNotice, setSavedNotice] = useState(false);

  const accent = isDark ? palette.emerald : "#059669";

  const handleSaveLocalProfile = () => {
    updateLocalProfile({ displayName: nameInput, city: cityInput });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: cardBg }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Identity Header */}
      <View style={styles.identityRow}>
        <View style={[styles.avatar, { backgroundColor: chipBg, borderColor: hairline }]}>
          <Text style={[styles.avatarText, { color: palette.textPrimary }]}>
            {profileInitials}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: palette.textPrimary }]}>{profile.displayName}</Text>
          <Text style={[styles.handle, { color: palette.textMuted }]}>
            {cloudAccount ? cloudAccount.email : "Local Device Profile · No account required"}
          </Text>
        </View>
      </View>

      {/* Personal Stats */}
      <View
        style={[
          styles.statsStrip,
          { borderTopColor: hairline, borderBottomColor: hairline }
        ]}
      >
        <View style={styles.statCell}>
          <Text style={[styles.statLabel, { color: palette.textMuted }]}>THIS WEEK</Text>
          <Text style={[styles.statValue, { color: palette.textPrimary }]}>
            {formatDistance(weeklyDistanceM)}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: hairline }]} />
        <View style={styles.statCell}>
          <Text style={[styles.statLabel, { color: palette.textMuted }]}>STEPS TODAY</Text>
          <Text style={[styles.statValue, { color: palette.textPrimary }]}>
            {todaySteps.toLocaleString()}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: hairline }]} />
        <View style={styles.statCell}>
          <Text style={[styles.statLabel, { color: palette.textMuted }]}>ACTIVITIES</Text>
          <Text style={[styles.statValue, { color: palette.textPrimary }]}>
            {activities.length}
          </Text>
        </View>
      </View>

      {/* Achievements & XP */}
      <View style={[styles.section, { borderBottomColor: hairline }]}>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
          Rank, Quests & Badges
        </Text>
        <Pressable
          onPress={() => router.push("/achievements")}
          style={[styles.syncCard, { backgroundColor: chipBg, borderColor: hairline }]}
        >
          <Award color={accent} size={18} strokeWidth={1.8} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.syncTitle, { color: palette.textPrimary }]}>
              Level {gamification.level} · {gamification.rankTitle} ({gamification.totalXp.toLocaleString()} XP)
            </Text>
            <Text style={[styles.syncSub, { color: palette.textMuted }]}>
              {gamification.streakDays}d streak · {gamification.unlockedBadgesCount}/{gamification.badges.length} badges unlocked
            </Text>
          </View>
          <ChevronRight color={palette.textMuted} size={16} />
        </Pressable>
      </View>

      {/* Personal Goals */}
      <View style={[styles.section, { borderBottomColor: hairline }]}>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Personal Goals</Text>
        <Pressable
          onPress={() => router.push("/goals")}
          style={[styles.syncCard, { backgroundColor: chipBg, borderColor: hairline }]}
        >
          <Target color={accent} size={18} strokeWidth={1.8} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.syncTitle, { color: palette.textPrimary }]}>
              {goals.weeklyDistanceKm} km / week · {goals.dailySteps.toLocaleString()} steps / day
            </Text>
            <Text style={[styles.syncSub, { color: palette.textMuted }]}>
              {goals.weeklyActivities} activities / week · Tap to edit targets
            </Text>
          </View>
          <ChevronRight color={palette.textMuted} size={16} />
        </Pressable>
      </View>

      {/* Storage & Optional Cloud Sync */}
      <View style={[styles.section, { borderBottomColor: hairline }]}>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
          Storage & Online Sync
        </Text>
        <Pressable
          onPress={() => router.push("/sync")}
          style={[styles.syncCard, { backgroundColor: chipBg, borderColor: hairline }]}
        >
          {cloudAccount ? (
            <Cloud color={accent} size={18} strokeWidth={1.8} />
          ) : (
            <HardDrive color={palette.textSecondary} size={18} strokeWidth={1.8} />
          )}
          <View style={{ flex: 1 }}>
            <Text style={[styles.syncTitle, { color: palette.textPrimary }]}>
              {cloudAccount ? "Cloud Sync Connected" : "Stored Locally on Device"}
            </Text>
            <Text style={[styles.syncSub, { color: palette.textMuted }]}>
              {cloudAccount
                ? `${cloudAccount.email} · ${unsyncedCount === 0 ? "All synced" : `${unsyncedCount} pending`}`
                : "Create an account anytime to back up and sync online"}
            </Text>
          </View>
          <ChevronRight color={palette.textMuted} size={16} />
        </Pressable>
      </View>

      {/* Local Profile Details (No account needed) */}
      <View style={[styles.section, { borderBottomColor: hairline }]}>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
          Local Profile Details
        </Text>
        <View style={styles.formGroup}>
          <Text style={[styles.fieldLabel, { color: palette.textMuted }]}>Display Name</Text>
          <TextInput
            value={nameInput}
            onChangeText={setNameInput}
            placeholder="Athlete"
            placeholderTextColor={palette.textMuted}
            style={[
              styles.input,
              { backgroundColor: chipBg, borderColor: hairline, color: palette.textPrimary }
            ]}
          />
        </View>
        <View style={styles.formGroup}>
          <Text style={[styles.fieldLabel, { color: palette.textMuted }]}>City / Location</Text>
          <TextInput
            value={cityInput}
            onChangeText={setCityInput}
            placeholder="Baguio City"
            placeholderTextColor={palette.textMuted}
            style={[
              styles.input,
              { backgroundColor: chipBg, borderColor: hairline, color: palette.textPrimary }
            ]}
          />
        </View>
        <Pressable
          onPress={handleSaveLocalProfile}
          style={[styles.saveBtn, { backgroundColor: accent }]}
        >
          <Text style={styles.saveBtnText}>
            {savedNotice ? "Saved Locally" : "Save Local Profile"}
          </Text>
        </Pressable>
      </View>

      {/* Privacy Notice */}
      <View style={[styles.section, { borderBottomWidth: 0 }]}>
        <View style={styles.privacyRow}>
          <Shield color={accent} size={16} strokeWidth={1.7} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.syncTitle, { color: palette.textPrimary }]}>
              Private & Local-First
            </Text>
            <Text style={[styles.syncSub, { color: palette.textMuted }]}>
              Data stays on this device unless you choose to sync · RA 10173 compliant
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  content: {
    paddingHorizontal: ATECH_SPACING.lg,
    paddingVertical: 20
  },
  identityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 20
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    fontSize: 15,
    fontWeight: "600"
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.3
  },
  handle: {
    fontSize: 12,
    marginTop: 2
  },
  statsStrip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1
  },
  statCell: {
    flex: 1,
    alignItems: "center"
  },
  divider: {
    width: 1,
    height: 24
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "500",
    letterSpacing: 0.5
  },
  statValue: {
    fontSize: 17,
    fontWeight: "600",
    marginTop: 3,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  section: {
    paddingVertical: 18,
    borderBottomWidth: 1
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12
  },
  syncCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14
  },
  syncTitle: {
    fontSize: 14,
    fontWeight: "600"
  },
  syncSub: {
    fontSize: 12,
    marginTop: 2
  },
  formGroup: {
    marginBottom: 12
  },
  fieldLabel: {
    fontSize: 12,
    marginBottom: 6
  },
  input: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14
  },
  saveBtn: {
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4
  },
  saveBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600"
  },
  privacyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  }
});
