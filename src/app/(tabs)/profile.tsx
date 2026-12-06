import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const menuItems = [
  {
    icon: "👤",
    title: "Personal Information",
    subtitle: "Manage your account details",
  },
  { icon: "🔔", title: "Notifications", subtitle: "Manage your alerts" },
  { icon: "🔒", title: "Privacy & Security", subtitle: "Protect your account" },
  { icon: "💱", title: "Currency", subtitle: "Sri Lankan Rupee (LKR)" },
  { icon: "❓", title: "Help & Support", subtitle: "Get help with PocketMap" },
];

export default function ProfileScreen() {
  const { isDark } = useAppTheme();
  const { logout } = useAuth();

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
      };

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
            <Text style={styles.avatarText}>U</Text>
          </View>

          <Text style={[styles.name, { color: colors.text }]}>
            PocketMap User
          </Text>

          <Text style={[styles.email, { color: colors.muted }]}>
            user@example.com
          </Text>

          <View
            style={[styles.memberBadge, { backgroundColor: colors.badgeBg }]}
          >
            <Text style={[styles.badgeText, { color: colors.badgeText }]}>
              ✨ PocketMap Member
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Account Settings
        </Text>

        {menuItems.map((item) => (
          <Pressable
            key={item.title}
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
                {item.subtitle}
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
});
