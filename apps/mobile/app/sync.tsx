import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { Check, Cloud, HardDrive, Lock, ShieldCheck } from "lucide-react-native";
import { BrandMark } from "../src/components/BrandMark";
import {
  useLocalData,
  type ActivitySport,
  type AthleteGender
} from "../src/store/LocalDataContext";
import { useMobileTheme } from "../src/theme/ThemeContext";

const SPORTS: { key: ActivitySport; label: string }[] = [
  { key: "walk", label: "Walk" },
  { key: "run", label: "Run" },
  { key: "trail", label: "Trail" }
];

const GENDERS: { key: AthleteGender; label: string }[] = [
  { key: "male", label: "Male" },
  { key: "female", label: "Female" },
  { key: "non_binary", label: "Non-binary" },
  { key: "prefer_not_to_say", label: "Skip" }
];

export default function CloudSyncModalScreen(): React.JSX.Element {
  const router = useRouter();
  const { isDark, palette, cardBg, chipBg, hairline } = useMobileTheme();
  const {
    profile,
    activities,
    cloudAccount,
    unsyncedCount,
    connectAndSyncAccount,
    syncPendingActivities,
    signOutCloud
  } = useLocalData();

  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [fullName, setFullName] = useState(
    profile.displayName === "Athlete" ? "" : profile.displayName
  );
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState(profile.city === "Local Device" ? "Baguio City" : profile.city);
  const [birthdate, setBirthdate] = useState("");
  const [gender, setGender] = useState<AthleteGender>("prefer_not_to_say");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [primarySport, setPrimarySport] = useState<ActivitySport>("run");
  const [emergencyContactName, setEmergencyContactName] = useState("");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const accent = isDark ? palette.emerald : "#059669";

  const handleConnect = async () => {
    setError(null);
    setSuccessMsg(null);

    if (authMode === "register" && fullName.trim().length < 2) {
      setError("Enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (authMode === "register" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (authMode === "register" && !acceptedTerms) {
      setError("Please accept the RA 10173 Privacy Policy and Terms to create an account.");
      return;
    }

    const parsedHeight = heightCm.trim() ? Number(heightCm) : undefined;
    const parsedWeight = weightKg.trim() ? Number(weightKg) : undefined;

    setSubmitting(true);
    try {
      const { syncedCount } = await connectAndSyncAccount({
        mode: authMode,
        fullName,
        username,
        email,
        phone,
        password,
        passwordConfirmation: confirmPassword,
        city,
        birthdate,
        gender,
        heightCm: parsedHeight && Number.isFinite(parsedHeight) ? parsedHeight : undefined,
        weightKg: parsedWeight && Number.isFinite(parsedWeight) ? parsedWeight : undefined,
        primarySport,
        emergencyContactName,
        emergencyContactPhone,
        acceptedTerms
      });
      setSuccessMsg(
        syncedCount > 0
          ? `Account connected and synced ${syncedCount} local ${syncedCount === 1 ? "activity" : "activities"} online.`
          : "Cloud account created. Future walks and runs will sync automatically."
      );
      setPassword("");
      setConfirmPassword("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleManualSync = async () => {
    const count = await syncPendingActivities();
    setSuccessMsg(
      count > 0
        ? `Synced ${count} pending ${count === 1 ? "activity" : "activities"}.`
        : "Everything is already up to date."
    );
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: cardBg }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.brandCenter}>
        <BrandMark size={46} />
        <Text style={[styles.heading, { color: palette.textPrimary }]}>
          {cloudAccount ? "Cloud Sync Active" : "Back Up & Sync Online"}
        </Text>
        <Text style={[styles.subHeading, { color: palette.textMuted }]}>
          {cloudAccount
            ? `Signed in as ${cloudAccount.email}. Your activities are backed up online and stored on this device.`
            : "Your walks and runs are stored privately on this device first. Create an account only when you want to back them up online."}
        </Text>
      </View>

      {/* Local Storage Summary Card */}
      <View style={[styles.summaryBox, { backgroundColor: chipBg, borderColor: hairline }]}>
        <View style={styles.summaryRow}>
          {cloudAccount ? (
            <Cloud color={accent} size={18} strokeWidth={1.8} />
          ) : (
            <HardDrive color={palette.textSecondary} size={18} strokeWidth={1.8} />
          )}
          <View style={styles.summaryMeta}>
            <Text style={[styles.summaryTitle, { color: palette.textPrimary }]}>
              {activities.length} {activities.length === 1 ? "activity" : "activities"} on this
              device
            </Text>
            <Text style={[styles.summaryCaption, { color: palette.textMuted }]}>
              {cloudAccount
                ? unsyncedCount > 0
                  ? `${unsyncedCount} waiting to sync`
                  : "All activities synced to cloud"
                : "Stored locally only — no account required"}
            </Text>
          </View>
        </View>
      </View>

      {successMsg && (
        <View style={[styles.feedbackBox, { borderColor: accent }]}>
          <Check color={accent} size={16} />
          <Text style={[styles.feedbackText, { color: palette.textPrimary }]}>{successMsg}</Text>
        </View>
      )}

      {error && (
        <View style={[styles.feedbackBox, { borderColor: palette.sos }]}>
          <Text style={[styles.feedbackText, { color: palette.sos }]}>{error}</Text>
        </View>
      )}

      {cloudAccount ? (
        <View style={styles.connectedActions}>
          <Pressable
            onPress={handleManualSync}
            style={[styles.primaryBtn, { backgroundColor: accent }]}
          >
            <Cloud color="#FFFFFF" size={16} />
            <Text style={styles.primaryBtnText}>Sync Now</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              signOutCloud();
              setSuccessMsg("Signed out. All local activities remain safely on this device.");
            }}
            style={[styles.secondaryBtn, { borderColor: hairline }]}
          >
            <Text style={[styles.secondaryBtnText, { color: palette.textPrimary }]}>
              Disconnect Account (Keep Local Data)
            </Text>
          </Pressable>

          <Pressable onPress={() => router.back()} style={styles.doneLink}>
            <Text style={[styles.doneLinkText, { color: palette.textMuted }]}>Done</Text>
          </Pressable>
        </View>
      ) : (
        <View>
          {/* Mode Switcher */}
          <View style={[styles.tabsRow, { borderBottomColor: hairline }]}>
            {(
              [
                { key: "register", label: "Create Account" },
                { key: "login", label: "Sign In" }
              ] as const
            ).map((tab) => {
              const active = authMode === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => {
                    setAuthMode(tab.key);
                    setError(null);
                  }}
                  style={[
                    styles.tabBtn,
                    active && { borderBottomColor: palette.textPrimary, borderBottomWidth: 2 }
                  ]}
                >
                  <Text
                    style={[
                      styles.tabLabel,
                      { color: active ? palette.textPrimary : palette.textMuted },
                      active && { fontWeight: "600" }
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.form}>
            {authMode === "register" && (
              <>
                <Text style={[styles.sectionKicker, { color: palette.textMuted }]}>
                  ACCOUNT DETAILS
                </Text>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Full Name *
                  </Text>
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Alex Reyes"
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.input,
                      { backgroundColor: chipBg, borderColor: hairline, color: palette.textPrimary }
                    ]}
                  />
                </View>

                <View style={styles.rowTwo}>
                  <View style={[styles.field, styles.half]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Username
                    </Text>
                    <TextInput
                      value={username}
                      onChangeText={setUsername}
                      placeholder="alexreyes"
                      placeholderTextColor={palette.textMuted}
                      autoCapitalize="none"
                      style={[
                        styles.input,
                        {
                          backgroundColor: chipBg,
                          borderColor: hairline,
                          color: palette.textPrimary
                        }
                      ]}
                    />
                  </View>
                  <View style={[styles.field, styles.half]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Mobile Number
                    </Text>
                    <TextInput
                      value={phone}
                      onChangeText={setPhone}
                      placeholder="+63 917 000 0000"
                      placeholderTextColor={palette.textMuted}
                      keyboardType="phone-pad"
                      style={[
                        styles.input,
                        {
                          backgroundColor: chipBg,
                          borderColor: hairline,
                          color: palette.textPrimary
                        }
                      ]}
                    />
                  </View>
                </View>
              </>
            )}

            <View style={styles.field}>
              <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>Email *</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={palette.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                style={[
                  styles.input,
                  { backgroundColor: chipBg, borderColor: hairline, color: palette.textPrimary }
                ]}
              />
            </View>

            <View style={authMode === "register" ? styles.rowTwo : undefined}>
              <View style={[styles.field, authMode === "register" && styles.half]}>
                <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                  Password *
                </Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Min 6 chars"
                  placeholderTextColor={palette.textMuted}
                  secureTextEntry
                  style={[
                    styles.input,
                    { backgroundColor: chipBg, borderColor: hairline, color: palette.textPrimary }
                  ]}
                />
              </View>

              {authMode === "register" && (
                <View style={[styles.field, styles.half]}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Confirm Password *
                  </Text>
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Re-enter"
                    placeholderTextColor={palette.textMuted}
                    secureTextEntry
                    style={[
                      styles.input,
                      {
                        backgroundColor: chipBg,
                        borderColor: hairline,
                        color: palette.textPrimary
                      }
                    ]}
                  />
                </View>
              )}
            </View>

            {authMode === "register" && (
              <>
                <View style={[styles.sectionDivider, { borderTopColor: hairline }]}>
                  <Text style={[styles.sectionKicker, { color: palette.textMuted }]}>
                    ATHLETE PROFILE
                  </Text>
                </View>

                <View style={styles.rowTwo}>
                  <View style={[styles.field, styles.half]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      City / Province
                    </Text>
                    <TextInput
                      value={city}
                      onChangeText={setCity}
                      placeholder="Baguio City"
                      placeholderTextColor={palette.textMuted}
                      style={[
                        styles.input,
                        {
                          backgroundColor: chipBg,
                          borderColor: hairline,
                          color: palette.textPrimary
                        }
                      ]}
                    />
                  </View>
                  <View style={[styles.field, styles.half]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Birthdate
                    </Text>
                    <TextInput
                      value={birthdate}
                      onChangeText={setBirthdate}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor={palette.textMuted}
                      style={[
                        styles.input,
                        {
                          backgroundColor: chipBg,
                          borderColor: hairline,
                          color: palette.textPrimary
                        }
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Primary Sport
                  </Text>
                  <View style={styles.chipRow}>
                    {SPORTS.map((item) => {
                      const active = primarySport === item.key;
                      return (
                        <Pressable
                          key={item.key}
                          onPress={() => setPrimarySport(item.key)}
                          style={[
                            styles.selectChip,
                            {
                              backgroundColor: active ? accent : chipBg,
                              borderColor: active ? accent : hairline
                            }
                          ]}
                        >
                          <Text
                            style={[
                              styles.selectChipText,
                              { color: active ? "#FFFFFF" : palette.textSecondary }
                            ]}
                          >
                            {item.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Gender / Category
                  </Text>
                  <View style={styles.chipRow}>
                    {GENDERS.map((item) => {
                      const active = gender === item.key;
                      return (
                        <Pressable
                          key={item.key}
                          onPress={() => setGender(item.key)}
                          style={[
                            styles.selectChip,
                            {
                              backgroundColor: active ? accent : chipBg,
                              borderColor: active ? accent : hairline
                            }
                          ]}
                        >
                          <Text
                            style={[
                              styles.selectChipText,
                              { color: active ? "#FFFFFF" : palette.textSecondary }
                            ]}
                          >
                            {item.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.rowTwo}>
                  <View style={[styles.field, styles.half]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Height (cm)
                    </Text>
                    <TextInput
                      value={heightCm}
                      onChangeText={setHeightCm}
                      placeholder="172"
                      placeholderTextColor={palette.textMuted}
                      keyboardType="decimal-pad"
                      style={[
                        styles.input,
                        {
                          backgroundColor: chipBg,
                          borderColor: hairline,
                          color: palette.textPrimary
                        }
                      ]}
                    />
                  </View>
                  <View style={[styles.field, styles.half]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Weight (kg)
                    </Text>
                    <TextInput
                      value={weightKg}
                      onChangeText={setWeightKg}
                      placeholder="68"
                      placeholderTextColor={palette.textMuted}
                      keyboardType="decimal-pad"
                      style={[
                        styles.input,
                        {
                          backgroundColor: chipBg,
                          borderColor: hairline,
                          color: palette.textPrimary
                        }
                      ]}
                    />
                  </View>
                </View>

                <View style={[styles.sectionDivider, { borderTopColor: hairline }]}>
                  <Text style={[styles.sectionKicker, { color: palette.textMuted }]}>
                    EMERGENCY SOS CONTACT (OPTIONAL)
                  </Text>
                </View>

                <View style={styles.rowTwo}>
                  <View style={[styles.field, styles.half]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Contact Name
                    </Text>
                    <TextInput
                      value={emergencyContactName}
                      onChangeText={setEmergencyContactName}
                      placeholder="Maria Reyes"
                      placeholderTextColor={palette.textMuted}
                      style={[
                        styles.input,
                        {
                          backgroundColor: chipBg,
                          borderColor: hairline,
                          color: palette.textPrimary
                        }
                      ]}
                    />
                  </View>
                  <View style={[styles.field, styles.half]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Contact Phone
                    </Text>
                    <TextInput
                      value={emergencyContactPhone}
                      onChangeText={setEmergencyContactPhone}
                      placeholder="+63 917 000 0000"
                      placeholderTextColor={palette.textMuted}
                      keyboardType="phone-pad"
                      style={[
                        styles.input,
                        {
                          backgroundColor: chipBg,
                          borderColor: hairline,
                          color: palette.textPrimary
                        }
                      ]}
                    />
                  </View>
                </View>

                <Pressable
                  onPress={() => setAcceptedTerms((v) => !v)}
                  style={styles.consentRow}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: acceptedTerms }}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: acceptedTerms ? accent : "transparent",
                        borderColor: acceptedTerms ? accent : hairline
                      }
                    ]}
                  >
                    {acceptedTerms && <Check color="#FFFFFF" size={12} strokeWidth={2.5} />}
                  </View>
                  <Text style={[styles.consentText, { color: palette.textSecondary }]}>
                    I agree to the ATECH Fitness Terms and RA 10173 Data Privacy Policy.
                  </Text>
                </Pressable>
              </>
            )}

            <Pressable
              onPress={handleConnect}
              disabled={submitting}
              style={[styles.primaryBtn, { backgroundColor: accent, opacity: submitting ? 0.6 : 1 }]}
            >
              <Lock color="#FFFFFF" size={15} />
              <Text style={styles.primaryBtnText}>
                {submitting
                  ? "Syncing..."
                  : authMode === "register"
                    ? "Create Account & Sync Local Data"
                    : "Sign In & Sync Local Data"}
              </Text>
            </Pressable>

            <Pressable onPress={() => router.back()} style={styles.doneLink}>
              <Text style={[styles.doneLinkText, { color: palette.textMuted }]}>
                Not now — keep storing locally
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={styles.privacyFooter}>
        <ShieldCheck color={palette.textMuted} size={14} />
        <Text style={[styles.privacyText, { color: palette.textMuted }]}>
          Local-first by design · Home privacy zone masked · RA 10173 compliant
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    paddingBottom: 40
  },
  brandCenter: {
    alignItems: "center",
    marginBottom: 20
  },
  heading: {
    fontSize: 20,
    fontWeight: "600",
    letterSpacing: -0.3,
    marginTop: 12
  },
  subHeading: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 6,
    maxWidth: 320
  },
  summaryBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  summaryMeta: {
    flex: 1
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "600"
  },
  summaryCaption: {
    fontSize: 12,
    marginTop: 2
  },
  feedbackBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14
  },
  feedbackText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "500"
  },
  tabsRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    marginBottom: 16
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: "transparent"
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: "500"
  },
  form: {
    gap: 12
  },
  sectionDivider: {
    borderTopWidth: 1,
    paddingTop: 14,
    marginTop: 4
  },
  sectionKicker: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.7
  },
  rowTwo: {
    flexDirection: "row",
    gap: 10
  },
  half: {
    flex: 1
  },
  field: {
    gap: 5
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "500"
  },
  input: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13
  },
  chipRow: {
    flexDirection: "row",
    gap: 8
  },
  selectChip: {
    flex: 1,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  selectChipText: {
    fontSize: 12,
    fontWeight: "500"
  },
  consentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center"
  },
  consentText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17
  },
  connectedActions: {
    gap: 12
  },
  primaryBtn: {
    height: 46,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 6
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600"
  },
  secondaryBtn: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: "500"
  },
  doneLink: {
    alignItems: "center",
    paddingVertical: 10
  },
  doneLinkText: {
    fontSize: 13,
    fontWeight: "500"
  },
  privacyFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 20
  },
  privacyText: {
    fontSize: 11
  }
});
