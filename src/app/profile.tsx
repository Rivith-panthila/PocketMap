import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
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
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.subtitle}>YOUR ACCOUNT</Text>
        <Text style={styles.title}>My Profile</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>U</Text>
          </View>
          <Text style={styles.name}>PocketMap User</Text>
          <Text style={styles.email}>user@example.com</Text>
          <View style={styles.memberBadge}>
            <Text style={styles.badgeText}>✨ PocketMap Member</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Account Settings</Text>

        {menuItems.map((item) => (
          <Pressable key={item.title} style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Text style={styles.icon}>{item.icon}</Text>
            </View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        ))}

        <Pressable style={styles.logoutButton}>
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>

        <Text style={styles.version}>POCKETMAP VERSION 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F5F8FA" },
  container: { padding: 20, paddingBottom: 35 },
  subtitle: {
    color: "#16A36A",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  title: {
    color: "#17212B",
    fontSize: 28,
    fontWeight: "800",
    marginTop: 7,
    marginBottom: 22,
  },
  profileCard: {
    backgroundColor: "white",
    borderRadius: 24,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E1E9E5",
    marginBottom: 28,
  },
  avatar: {
    width: 75,
    height: 75,
    borderRadius: 25,
    backgroundColor: "#16A36A",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "white", fontSize: 32, fontWeight: "800" },
  name: { color: "#17212B", fontSize: 19, fontWeight: "800", marginTop: 14 },
  email: { color: "#687782", fontSize: 12, marginTop: 5 },
  memberBadge: {
    backgroundColor: "#E5F3EC",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 13,
  },
  badgeText: { color: "#16764F", fontSize: 11, fontWeight: "700" },
  sectionTitle: {
    color: "#17212B",
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 13,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 17,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E1E9E5",
  },
  menuIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#F0F7F3",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: { fontSize: 20 },
  menuInfo: { flex: 1, marginLeft: 12 },
  menuTitle: { color: "#17212B", fontSize: 13, fontWeight: "700" },
  menuSubtitle: { color: "#687782", fontSize: 10, marginTop: 5 },
  arrow: { color: "#687782", fontSize: 25 },
  logoutButton: {
    backgroundColor: "#FCEBEC",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginTop: 15,
  },
  logoutText: { color: "#D94E5B", fontWeight: "800", fontSize: 14 },
  version: {
    color: "#A0AAB0",
    textAlign: "center",
    fontSize: 10,
    fontWeight: "700",
    marginTop: 24,
    letterSpacing: 1,
  },
});
