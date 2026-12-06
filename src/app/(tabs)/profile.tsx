import { auth } from "@/constants/firebase";
import { useAuth } from "@/context/AuthContext";
import {
  currencyOptions,
  useCurrency,
  type Currency,
} from "@/context/CurrencyContext";
import { useAppTheme } from "@/context/ThemeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type NotificationSettings = {
  budgetAlerts: boolean;
  transactionAlerts: boolean;
  monthlySummary: boolean;
};

const defaultNotifications: NotificationSettings = {
  budgetAlerts: true,
  transactionAlerts: true,
  monthlySummary: true,
};

const menuItems = [
  {
    icon: "👤",
    title: "Personal Information",
    subtitle: "Manage your account details",
  },
  { icon: "🔔", title: "Notifications", subtitle: "Manage your alerts" },
  {
    icon: "🔒",
    title: "Privacy & Security",
    subtitle: "Protect your account",
  },
  { icon: "💱", title: "Currency", subtitle: "Choose your currency" },
  {
    icon: "❓",
    title: "Help & Support",
    subtitle: "Get help with PocketMap",
  },
];

const faqItems = [
  {
    icon: "👤",
    question: "How can I update my profile?",
    answer:
      "Open Profile, select Personal Information, enter your new name and tap Save Changes.",
  },
  {
    icon: "🔐",
    question: "How can I reset my password?",
    answer:
      "Open Profile > Privacy & Security and select Send Password Reset Email. Follow the instructions sent to your email.",
  },
  {
    icon: "📧",
    question: "How can I verify my email?",
    answer:
      "Open Profile > Privacy & Security and tap Verify Email. Check your inbox and follow the verification link.",
  },
  {
    icon: "💳",
    question: "How can I add a transaction?",
    answer:
      "Open Transactions and use the Add Transaction option to record your income or expenses.",
  },
  {
    icon: "💰",
    question: "How can I manage my budget?",
    answer:
      "Open Budget to create or update monthly spending limits for different categories.",
  },
  {
    icon: "📊",
    question: "How can I view my spending reports?",
    answer:
      "Open Reports to see your monthly expenses, category breakdowns and spending insights.",
  },
  {
    icon: "💱",
    question: "Can I change my currency?",
    answer:
      "Go to Profile > Currency and select your preferred currency. PocketMap currently changes the displayed currency symbol, not the actual exchange value.",
  },
  {
    icon: "🔔",
    question: "How can I manage notifications?",
    answer:
      "Open Profile > Notifications to manage your notification preferences.",
  },
];

export default function ProfileScreen() {
  const { isDark } = useAppTheme();
  const { user, logout } = useAuth();

  const { selectedCurrency, currencyLoading, setCurrency } = useCurrency();

  const [name, setName] = useState(user?.displayName ?? "");
  const [editName, setEditName] = useState(user?.displayName ?? "");

  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [securityModalVisible, setSecurityModalVisible] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [sendingVerification, setSendingVerification] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const [emailVerified, setEmailVerified] = useState(
    user?.emailVerified ?? false,
  );

  const [notificationModalVisible, setNotificationModalVisible] =
    useState(false);

  const [notifications, setNotifications] =
    useState<NotificationSettings>(defaultNotifications);

  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [savingNotification, setSavingNotification] = useState(false);

  const storageKey = user?.uid ? `pocketmap_notifications_${user.uid}` : null;

  const [currencyModalVisible, setCurrencyModalVisible] = useState(false);
  const [savingCurrency, setSavingCurrency] = useState(false);

  const [helpModalVisible, setHelpModalVisible] = useState(false);

  useEffect(() => {
    setName(user?.displayName ?? "");
    setEditName(user?.displayName ?? "");
    setEmailVerified(user?.emailVerified ?? false);
  }, [user]);

  // Load notification settings
  useEffect(() => {
    let active = true;

    const loadNotifications = async () => {
      if (!storageKey) {
        setNotificationsLoading(false);
        return;
      }

      setNotificationsLoading(true);

      try {
        const saved = await AsyncStorage.getItem(storageKey);

        if (saved && active) {
          const parsed = JSON.parse(saved);

          setNotifications({
            budgetAlerts:
              typeof parsed.budgetAlerts === "boolean"
                ? parsed.budgetAlerts
                : true,
            transactionAlerts:
              typeof parsed.transactionAlerts === "boolean"
                ? parsed.transactionAlerts
                : true,
            monthlySummary:
              typeof parsed.monthlySummary === "boolean"
                ? parsed.monthlySummary
                : true,
          });
        } else if (active) {
          setNotifications(defaultNotifications);
        }
      } catch {
        if (active) {
          Alert.alert("Error", "Could not load notification settings.");
        }
      } finally {
        if (active) {
          setNotificationsLoading(false);
        }
      }
    };

    loadNotifications();

    return () => {
      active = false;
    };
  }, [storageKey]);

  // Update notification settings
  const updateNotification = async (
    key: keyof NotificationSettings,
    value: boolean,
  ) => {
    if (!storageKey || savingNotification) return;

    const previous = notifications;
    const updated = {
      ...previous,
      [key]: value,
    };

    setNotifications(updated);
    setSavingNotification(true);

    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      setNotifications(previous);
      Alert.alert(
        "Error",
        "Could not save notification settings. Please try again.",
      );
    } finally {
      setSavingNotification(false);
    }
  };

  // Update selected currency
  const updateCurrency = async (currency: Currency) => {
    if (savingCurrency) return;

    setSavingCurrency(true);

    try {
      await setCurrency(currency);
      setCurrencyModalVisible(false);
    } catch (error) {
      console.error("Currency update error:", error);
      Alert.alert("Error", "Could not save currency. Please try again.");
    } finally {
      setSavingCurrency(false);
    }
  };

  // Save personal information
  const savePersonalInfo = async () => {
    const trimmedName = editName.trim();

    if (!trimmedName) {
      Alert.alert("Invalid Name", "Please enter your name.");
      return;
    }

    if (!user) {
      Alert.alert("Error", "No authenticated user found.");
      return;
    }

    try {
      setSaving(true);
      await updateProfile(user, { displayName: trimmedName });
      setName(trimmedName);
      setModalVisible(false);
      Alert.alert("Success", "Your profile has been updated.");
    } catch {
      Alert.alert("Error", "Could not update your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Send password reset email
  const sendResetEmail = async () => {
    if (!user?.email) {
      Alert.alert("Error", "No email address found.");
      return;
    }

    try {
      setSendingReset(true);
      await sendPasswordResetEmail(auth, user.email);

      Alert.alert(
        "Email Sent",
        "Password reset instructions have been sent to your email.",
      );
    } catch {
      Alert.alert(
        "Error",
        "Could not send password reset email. Please try again.",
      );
    } finally {
      setSendingReset(false);
    }
  };

  // Send email verification
  const sendVerification = async () => {
    if (!user) {
      Alert.alert("Error", "No authenticated user found.");
      return;
    }

    if (user.emailVerified) {
      setEmailVerified(true);
      Alert.alert("Already Verified", "Your email is already verified.");
      return;
    }

    try {
      setSendingVerification(true);
      await sendEmailVerification(user);

      Alert.alert(
        "Verification Sent",
        "Please check your email and verify your account.",
      );
    } catch {
      Alert.alert(
        "Error",
        "Could not send verification email. Please try again.",
      );
    } finally {
      setSendingVerification(false);
    }
  };

  // Check email verification
  const checkVerification = async () => {
    if (!user) {
      Alert.alert("Error", "No authenticated user found.");
      return;
    }

    try {
      setCheckingVerification(true);
      await reload(user);

      const verified = user.emailVerified;
      setEmailVerified(verified);

      Alert.alert(
        verified ? "Verified" : "Not Verified",
        verified
          ? "Your email address is verified."
          : "Please check your inbox and verify your email.",
      );
    } catch {
      Alert.alert("Error", "Could not check verification status.");
    } finally {
      setCheckingVerification(false);
    }
  };

  // Open support email
  const contactSupport = async () => {
    const emailUrl = "mailto:panthilarivith470@gmail.com?subject=PocketMap%20Support";

    try {
      await Linking.openURL(emailUrl);
    } catch {
      Alert.alert(
        "Unable to Open Email",
        "Please open your email application and contact the PocketMap support team.",
      );
    }
  };

  // Confirm logout
  const confirmLogout = () => {
    Alert.alert(
      "Are you sure?",
      "Do you really want to log out of PocketMap?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Yes, Log Out",
          style: "destructive",
          onPress: logout,
        },
      ],
      { cancelable: true },
    );
  };

  const colors = isDark
    ? {
        background: "#101B2D",
        card: "rgba(25,40,61,0.95)",
        text: "#F5F8FA",
        muted: "#A8B6C5",
        border: "#304357",
        green: "#27C989",
        iconBg: "#193C37",
        badgeBg: "#193C37",
        badgeText: "#27C989",
        logoutBg: "#40252D",
        logoutText: "#FF7373",
        inputBg: "#14243A",
      }
    : {
        background: "#F5F8FA",
        card: "#FFFFFF",
        text: "#17212B",
        muted: "#687782",
        border: "#E1E9E5",
        green: "#16A36A",
        iconBg: "#F0F7F3",
        badgeBg: "#E5F3EC",
        badgeText: "#16764F",
        logoutBg: "#FCEBEC",
        logoutText: "#D94E5B",
        inputBg: "#F5F8FA",
      };

  const notificationOptions: {
    key: keyof NotificationSettings;
    title: string;
    subtitle: string;
    icon: string;
  }[] = [
    {
      key: "budgetAlerts",
      title: "Budget Alerts",
      subtitle: "Get alerts when spending approaches your budget limit.",
      icon: "💰",
    },
    {
      key: "transactionAlerts",
      title: "Transaction Alerts",
      subtitle: "Get notified about income and expense activity.",
      icon: "💳",
    },
    {
      key: "monthlySummary",
      title: "Monthly Summary",
      subtitle: "Receive a monthly overview of your finances.",
      icon: "📊",
    },
  ];

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.subtitle, { color: colors.green }]}>
          YOUR ACCOUNT
        </Text>

        <Text style={[styles.title, { color: colors.text }]}>My Profile</Text>

        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.avatar, { backgroundColor: colors.green }]}>
            <Text style={styles.avatarText}>
              {(name || user?.email || "U").charAt(0).toUpperCase()}
            </Text>
          </View>

          <Text style={[styles.name, { color: colors.text }]}>
            {name || "Add your name"}
          </Text>

          <Text style={[styles.email, { color: colors.muted }]}>
            {user?.email ?? "No email available"}
          </Text>

          <View
            style={[styles.memberBadge, { backgroundColor: colors.badgeBg }]}
          >
            <Text style={[styles.badgeText, { color: colors.badgeText }]}>
              PocketMap Member
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Account Settings
        </Text>

        {menuItems.map((item) => (
          <Pressable
            key={item.title}
            onPress={() => {
              if (item.title === "Personal Information") {
                setEditName(name);
                setModalVisible(true);
              } else if (item.title === "Privacy & Security") {
                setSecurityModalVisible(true);
              } else if (item.title === "Notifications") {
                setNotificationModalVisible(true);
              } else if (item.title === "Currency") {
                setCurrencyModalVisible(true);
              } else if (item.title === "Help & Support") {
                setHelpModalVisible(true);
              }
            }}
            style={[
              styles.menuItem,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={[styles.menuIcon, { backgroundColor: colors.iconBg }]}>
              <Text style={styles.icon}>{item.icon}</Text>
            </View>

            <View style={styles.menuInfo}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                {item.title}
              </Text>

              <Text style={[styles.menuSubtitle, { color: colors.muted }]}>
                {item.title === "Currency"
                  ? `${selectedCurrency.name} (${selectedCurrency.code})`
                  : item.subtitle}
              </Text>
            </View>

            <Text style={[styles.arrow, { color: colors.muted }]}>›</Text>
          </Pressable>
        ))}

        <Pressable
          onPress={confirmLogout}
          style={[styles.logoutButton, { backgroundColor: colors.logoutBg }]}
        >
          <Text style={[styles.logoutText, { color: colors.logoutText }]}>
            Log Out
          </Text>
        </Pressable>

        <Text style={styles.version}>POCKETMAP VERSION 1.0.0</Text>
      </ScrollView>

      {/* Personal Information Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!saving) setModalVisible(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Personal Information
            </Text>

            <Text style={[styles.inputLabel, { color: colors.muted }]}>
              Full Name
            </Text>

            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder="Enter your name"
              placeholderTextColor={colors.muted}
              editable={!saving}
              autoCapitalize="words"
              maxLength={50}
              style={[
                styles.nameInput,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  backgroundColor: colors.inputBg,
                },
              ]}
            />

            <Text style={[styles.inputLabel, { color: colors.muted }]}>
              Email Address
            </Text>

            <View
              style={[
                styles.emailInput,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.inputBg,
                },
              ]}
            >
              <Text style={{ color: colors.muted }}>
                {user?.email ?? "No email available"}
              </Text>
            </View>

            <Pressable
              disabled={saving}
              onPress={savePersonalInfo}
              style={[
                styles.saveButton,
                { backgroundColor: colors.green },
                saving && { opacity: 0.7 },
              ]}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>Save Changes</Text>
              )}
            </Pressable>

            <Pressable
              disabled={saving}
              onPress={() => setModalVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={{ color: colors.muted, fontWeight: "700" }}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Privacy & Security Modal */}
      <Modal
        visible={securityModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!sendingReset && !sendingVerification && !checkingVerification) {
            setSecurityModalVisible(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <ScrollView
            contentContainerStyle={styles.modalScroll}
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Privacy & Security
              </Text>

              <Text style={[styles.inputLabel, { color: colors.muted }]}>
                EMAIL ADDRESS
              </Text>

              <Text style={{ color: colors.text, marginBottom: 15 }}>
                {user?.email ?? "No email available"}
              </Text>

              <View
                style={[
                  styles.securityStatus,
                  {
                    backgroundColor: emailVerified
                      ? colors.badgeBg
                      : colors.logoutBg,
                  },
                ]}
              >
                <Text
                  style={{
                    color: emailVerified ? colors.badgeText : colors.logoutText,
                    fontWeight: "700",
                  }}
                >
                  {emailVerified ? "✓ Email Verified" : "⚠ Email Not Verified"}
                </Text>
              </View>

              {!emailVerified && (
                <Pressable
                  disabled={sendingVerification}
                  onPress={sendVerification}
                  style={[
                    styles.saveButton,
                    { backgroundColor: colors.green },
                    sendingVerification && { opacity: 0.7 },
                  ]}
                >
                  {sendingVerification ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.saveButtonText}>Verify Email</Text>
                  )}
                </Pressable>
              )}

              <Pressable
                disabled={checkingVerification}
                onPress={checkVerification}
                style={[styles.securityButton, { borderColor: colors.border }]}
              >
                {checkingVerification ? (
                  <ActivityIndicator color={colors.green} />
                ) : (
                  <Text style={{ color: colors.text, fontWeight: "700" }}>
                    Check Verification Status
                  </Text>
                )}
              </Pressable>

              <View style={{ height: 18 }} />

              <Text style={[styles.inputLabel, { color: colors.muted }]}>
                PASSWORD SECURITY
              </Text>

              <Pressable
                disabled={sendingReset}
                onPress={sendResetEmail}
                style={[
                  styles.saveButton,
                  { backgroundColor: colors.green },
                  sendingReset && { opacity: 0.7 },
                ]}
              >
                {sendingReset ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    Send Password Reset Email
                  </Text>
                )}
              </Pressable>

              <Pressable
                disabled={
                  sendingReset || sendingVerification || checkingVerification
                }
                onPress={() => setSecurityModalVisible(false)}
                style={styles.cancelButton}
              >
                <Text style={{ color: colors.muted, fontWeight: "700" }}>
                  Close
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Notifications Modal */}
      <Modal
        visible={notificationModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!savingNotification) {
            setNotificationModalVisible(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Notifications
            </Text>

            <Text
              style={[styles.notificationDescription, { color: colors.muted }]}
            >
              Choose which notifications you want to receive. Your preferences
              are saved automatically.
            </Text>

            {notificationsLoading ? (
              <ActivityIndicator
                size="large"
                color={colors.green}
                style={{ marginVertical: 30 }}
              />
            ) : (
              notificationOptions.map((item) => (
                <View
                  key={item.key}
                  style={[
                    styles.notificationItem,
                    { borderColor: colors.border },
                  ]}
                >
                  <View
                    style={[
                      styles.notificationIcon,
                      { backgroundColor: colors.iconBg },
                    ]}
                  >
                    <Text style={{ fontSize: 21 }}>{item.icon}</Text>
                  </View>

                  <View style={styles.notificationInfo}>
                    <Text
                      style={[styles.notificationTitle, { color: colors.text }]}
                    >
                      {item.title}
                    </Text>

                    <Text
                      style={[
                        styles.notificationSubtitle,
                        { color: colors.muted },
                      ]}
                    >
                      {item.subtitle}
                    </Text>
                  </View>

                  <Switch
                    value={notifications[item.key]}
                    disabled={savingNotification}
                    onValueChange={(value) =>
                      updateNotification(item.key, value)
                    }
                    trackColor={{
                      false: colors.border,
                      true: colors.green,
                    }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              ))
            )}

            <View
              style={[
                styles.notificationNote,
                { backgroundColor: colors.iconBg },
              ]}
            >
              <Text
                style={[styles.notificationNoteText, { color: colors.muted }]}
              >
                These settings save your notification preferences. Actual
                background and push notifications will be connected separately.
              </Text>
            </View>

            <Pressable
              disabled={savingNotification}
              onPress={() => setNotificationModalVisible(false)}
              style={styles.cancelButton}
            >
              <Text
                style={{
                  color: colors.green,
                  fontWeight: "800",
                }}
              >
                Done
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Currency Modal */}
      <Modal
        visible={currencyModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!savingCurrency) setCurrencyModalVisible(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Choose Currency
            </Text>

            <Text style={[styles.currencyDescription, { color: colors.muted }]}>
              Select the currency you want to use in PocketMap.
            </Text>

            {currencyLoading ? (
              <ActivityIndicator
                size="large"
                color={colors.green}
                style={{ marginVertical: 25 }}
              />
            ) : (
              currencyOptions.map((currency) => {
                const isSelected = selectedCurrency.code === currency.code;

                return (
                  <Pressable
                    key={currency.code}
                    disabled={savingCurrency}
                    onPress={() => updateCurrency(currency)}
                    style={[
                      styles.currencyItem,
                      {
                        backgroundColor: isSelected
                          ? colors.iconBg
                          : "transparent",
                        borderColor: isSelected ? colors.green : colors.border,
                      },
                    ]}
                  >
                    <View style={styles.currencyInfo}>
                      <Text
                        style={[styles.currencySymbol, { color: colors.green }]}
                      >
                        {currency.symbol}
                      </Text>

                      <View style={{ flex: 1 }}>
                        <Text
                          style={[styles.currencyName, { color: colors.text }]}
                        >
                          {currency.name}
                        </Text>

                        <Text
                          style={[styles.currencyCode, { color: colors.muted }]}
                        >
                          {currency.code}
                        </Text>
                      </View>
                    </View>

                    <Text
                      style={{
                        color: colors.green,
                        fontSize: 18,
                        fontWeight: "800",
                      }}
                    >
                      {isSelected ? "✓" : ""}
                    </Text>
                  </Pressable>
                );
              })
            )}

            {savingCurrency && (
              <ActivityIndicator
                color={colors.green}
                style={{ marginTop: 10 }}
              />
            )}

            <Pressable
              disabled={savingCurrency}
              onPress={() => setCurrencyModalVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={{ color: colors.muted, fontWeight: "700" }}>
                Close
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Help & Support Modal */}
      <Modal
        visible={helpModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setHelpModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <ScrollView
            contentContainerStyle={styles.modalScroll}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Help & Support
              </Text>

              <Text style={[styles.helpDescription, { color: colors.muted }]}>
                Need help using PocketMap? Find answers to common questions
                below.
              </Text>

              {faqItems.map((item) => (
                <View
                  key={item.question}
                  style={[styles.faqItem, { borderBottomColor: colors.border }]}
                >
                  <Text style={[styles.faqQuestion, { color: colors.text }]}>
                    {item.icon} {item.question}
                  </Text>

                  <Text style={[styles.faqAnswer, { color: colors.muted }]}>
                    {item.answer}
                  </Text>
                </View>
              ))}

              <View
                style={[styles.supportBox, { backgroundColor: colors.iconBg }]}
              >
                <Text style={[styles.supportTitle, { color: colors.text }]}>
                  Still need help?
                </Text>

                <Text
                  style={[styles.supportDescription, { color: colors.muted }]}
                >
                  Contact our support team through email if you need further
                  assistance.
                </Text>

                <Pressable
                  onPress={contactSupport}
                  style={[styles.saveButton, { backgroundColor: colors.green }]}
                >
                  <Text style={styles.saveButtonText}>✉ Contact Support</Text>
                </Pressable>
              </View>

              <Pressable
                onPress={() => setHelpModalVisible(false)}
                style={styles.cancelButton}
              >
                <Text style={{ color: colors.muted, fontWeight: "700" }}>
                  Close
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },

  container: {
    padding: 20,
    paddingBottom: 35,
  },

  subtitle: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  title: {
    fontSize: 28,
    fontWeight: "800",
    marginTop: 7,
    marginBottom: 22,
  },

  profileCard: {
    borderRadius: 24,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    marginBottom: 28,
  },

  avatar: {
    width: 75,
    height: 75,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    color: "white",
    fontSize: 32,
    fontWeight: "800",
  },

  name: {
    fontSize: 19,
    fontWeight: "800",
    marginTop: 14,
  },

  email: {
    fontSize: 12,
    marginTop: 5,
  },

  memberBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 13,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 13,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 17,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },

  menuIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  icon: { fontSize: 20 },

  menuInfo: {
    flex: 1,
    marginLeft: 12,
  },

  menuTitle: {
    fontSize: 13,
    fontWeight: "700",
  },

  menuSubtitle: {
    fontSize: 10,
    marginTop: 5,
  },

  arrow: {
    fontSize: 25,
  },

  logoutButton: {
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginTop: 15,
  },

  logoutText: {
    fontWeight: "800",
    fontSize: 14,
  },

  version: {
    color: "#A0AAB0",
    textAlign: "center",
    fontSize: 10,
    fontWeight: "700",
    marginTop: 24,
    letterSpacing: 1,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    padding: 20,
  },

  modalScroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 15,
  },

  modalCard: {
    borderRadius: 22,
    padding: 22,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 22,
  },

  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },

  nameInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
    fontSize: 15,
  },

  emailInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 22,
  },

  saveButton: {
    padding: 15,
    borderRadius: 13,
    alignItems: "center",
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  cancelButton: {
    alignItems: "center",
    padding: 14,
  },

  securityStatus: {
    padding: 13,
    borderRadius: 12,
    marginBottom: 18,
    alignItems: "center",
  },

  securityButton: {
    padding: 14,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    marginTop: 12,
  },

  notificationDescription: {
    fontSize: 12,
    lineHeight: 19,
    marginTop: -12,
    marginBottom: 18,
  },

  notificationItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
  },

  notificationIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  notificationInfo: {
    flex: 1,
    marginLeft: 11,
    marginRight: 8,
  },

  notificationTitle: {
    fontSize: 13,
    fontWeight: "800",
  },

  notificationSubtitle: {
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },

  notificationNote: {
    padding: 12,
    borderRadius: 12,
    marginTop: 18,
  },

  notificationNoteText: {
    fontSize: 10,
    lineHeight: 16,
  },

  currencyDescription: {
    fontSize: 12,
    lineHeight: 19,
    marginTop: -12,
    marginBottom: 18,
  },

  currencyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },

  currencyInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  currencySymbol: {
    fontSize: 20,
    fontWeight: "800",
    width: 45,
  },

  currencyName: {
    fontSize: 13,
    fontWeight: "700",
  },

  currencyCode: {
    fontSize: 11,
    marginTop: 3,
  },

  // Help & Support styles
  helpDescription: {
    fontSize: 12,
    lineHeight: 19,
    marginTop: -12,
    marginBottom: 12,
  },

  faqItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
  },

  faqQuestion: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 7,
    lineHeight: 20,
  },

  faqAnswer: {
    fontSize: 12,
    lineHeight: 19,
  },

  supportBox: {
    padding: 16,
    borderRadius: 15,
    marginTop: 22,
  },

  supportTitle: {
    fontSize: 15,
    fontWeight: "800",
  },

  supportDescription: {
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
    marginBottom: 15,
  },
});
