import { useAppTheme } from "@/context/ThemeContext";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const { isDark: darkMode, toggleTheme } = useAppTheme();

  const colors = darkMode
    ? {
        background: "#101B2D",
        card: "rgba(25,40,61,0.95)",
        text: "#F5F8FA",
        muted: "#A8B6C5",
        border: "#304357",
        green: "#27C989",
        red: "#FF7373",
      }
    : {
        background: "#F5F8FA",
        card: "rgba(255,255,255,0.95)",
        text: "#17212B",
        muted: "#687782",
        border: "#E1E9E5",
        green: "#16A36A",
        red: "#E45D68",
      };

  const transactions = [
    {
      icon: "🍔",
      name: "Food & Drinks",
      date: "Today, 10:30 AM",
      amount: "- Rs. 1,500",
      income: false,
    },
    {
      icon: "💰",
      name: "Monthly Salary",
      date: "Today, 9:00 AM",
      amount: "+ Rs. 85,000",
      income: true,
    },
    {
      icon: "🚕",
      name: "Transport",
      date: "Yesterday",
      amount: "- Rs. 800",
      income: false,
    },
  ];

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.muted }]}>
              WELCOME BACK 👋
            </Text>
            <Text style={[styles.heading, { color: colors.text }]}>
              PocketMap
            </Text>
          </View>

          <Pressable
            onPress={toggleTheme}
            style={[
              styles.themeButton,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={styles.themeIcon}>{darkMode ? "☀️" : "🌙"}</Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.balanceCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.cardLabel, { color: colors.muted }]}>
            TOTAL BALANCE
          </Text>

          <Text style={[styles.balance, { color: colors.text }]}>
            Rs. 125,450.00
          </Text>

          <View style={styles.balanceFooter}>
            <Text style={[styles.cardLabel, { color: colors.muted }]}>
              Your available balance
            </Text>
            <Text style={{ color: colors.green, fontWeight: "700" }}>
              ↗ +12.5%
            </Text>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={styles.summaryIcon}>↙️</Text>
            <Text style={[styles.cardLabel, { color: colors.muted }]}>
              INCOME
            </Text>
            <Text style={[styles.summaryAmount, { color: colors.green }]}>
              Rs. 85,000
            </Text>
          </View>

          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={styles.summaryIcon}>↗️</Text>
            <Text style={[styles.cardLabel, { color: colors.muted }]}>
              EXPENSES
            </Text>
            <Text style={[styles.summaryAmount, { color: colors.red }]}>
              Rs. 24,550
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Recent Transactions
          </Text>
          <Text style={{ color: colors.green, fontWeight: "700" }}>
            See all
          </Text>
        </View>

        {transactions.map((item, index) => (
          <View
            key={index}
            style={[
              styles.transaction,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.transactionIcon,
                { backgroundColor: colors.background },
              ]}
            >
              <Text style={{ fontSize: 22 }}>{item.icon}</Text>
            </View>

            <View style={styles.transactionInfo}>
              <Text style={[styles.transactionName, { color: colors.text }]}>
                {item.name}
              </Text>
              <Text style={[styles.cardLabel, { color: colors.muted }]}>
                {item.date}
              </Text>
            </View>

            <Text
              style={{
                color: item.income ? colors.green : colors.red,
                fontWeight: "700",
              }}
            >
              {item.amount}
            </Text>
          </View>
        ))}

        <View
          style={[
            styles.tipCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={{ fontSize: 22 }}>💡</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.transactionName, { color: colors.text }]}>
              Smart Saving Tip
            </Text>
            <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>
              Track your daily expenses to improve your savings.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { padding: 20, paddingBottom: 35 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  greeting: { fontSize: 11, fontWeight: "700", letterSpacing: 1.5 },
  heading: { fontSize: 28, fontWeight: "800", marginTop: 5 },
  themeButton: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  themeIcon: { fontSize: 21 },
  balanceCard: {
    borderRadius: 25,
    padding: 24,
    borderWidth: 1,
    marginBottom: 18,
  },
  cardLabel: { fontSize: 11, fontWeight: "600", letterSpacing: 0.5 },
  balance: {
    fontSize: 30,
    fontWeight: "800",
    marginTop: 12,
    marginBottom: 20,
  },
  balanceFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryRow: { flexDirection: "row", gap: 12, marginBottom: 30 },
  summaryCard: { flex: 1, borderRadius: 20, padding: 17, borderWidth: 1 },
  summaryIcon: { fontSize: 21, marginBottom: 12 },
  summaryAmount: { fontSize: 16, fontWeight: "800", marginTop: 9 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800" },
  transaction: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 10,
  },
  transactionIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  transactionInfo: { flex: 1, marginLeft: 12, gap: 5 },
  transactionName: { fontSize: 14, fontWeight: "700" },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 17,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 12,
  },
});
