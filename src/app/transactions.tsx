import { useAppTheme } from "@/context/ThemeContext";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const initialTransactions = [
  {
    id: "1",
    icon: "🍔",
    name: "Food & Drinks",
    category: "Food",
    date: "Today",
    amount: 1500,
    type: "expense",
  },
  {
    id: "2",
    icon: "💰",
    name: "Monthly Salary",
    category: "Salary",
    date: "Today",
    amount: 85000,
    type: "income",
  },
  {
    id: "3",
    icon: "🚕",
    name: "Transport",
    category: "Travel",
    date: "Yesterday",
    amount: 800,
    type: "expense",
  },
  {
    id: "4",
    icon: "🛍️",
    name: "Shopping",
    category: "Shopping",
    date: "Yesterday",
    amount: 3500,
    type: "expense",
  },
];

export default function TransactionsScreen() {
  const [filter, setFilter] = useState("All");
  const { isDark } = useAppTheme();

  const colors = isDark
    ? {
        background: "#101B2D",
        card: "#19283D",
        text: "#F5F8FA",
        muted: "#A8B6C5",
        border: "#304357",
        green: "#27C989",
        red: "#FF7373",
        iconBg: "#243D4D",
        activeBg: "#27C989",
      }
    : {
        background: "#F5F8FA",
        card: "#FFFFFF",
        text: "#17212B",
        muted: "#687782",
        border: "#E1E9E5",
        green: "#16A36A",
        red: "#E45D68",
        iconBg: "#F0F7F3",
        activeBg: "#16A36A",
      };

  const filtered = initialTransactions.filter((item) => {
    if (filter === "All") return true;
    return item.type === filter.toLowerCase();
  });

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.subtitle, { color: colors.green }]}>
          MANAGE YOUR MONEY
        </Text>

        <Text style={[styles.title, { color: colors.text }]}>Transactions</Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          Your income and expenses in one place.
        </Text>

        <View style={styles.summaryRow}>
          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.label, { color: colors.muted }]}>
              TOTAL INCOME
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
            <Text style={[styles.label, { color: colors.muted }]}>
              TOTAL EXPENSES
            </Text>
            <Text style={[styles.summaryAmount, { color: colors.red }]}>
              Rs. 5,800
            </Text>
          </View>
        </View>

        <View style={styles.filters}>
          {["All", "Income", "Expense"].map((item) => (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[
                styles.filterButton,
                {
                  backgroundColor:
                    filter === item ? colors.activeBg : colors.card,
                  borderColor:
                    filter === item ? colors.activeBg : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: filter === item ? "#FFFFFF" : colors.muted,
                  },
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Recent Activity
        </Text>

        {filtered.map((item) => (
          <View
            key={item.id}
            style={[
              styles.transaction,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={[styles.iconBox, { backgroundColor: colors.iconBg }]}>
              <Text style={styles.icon}>{item.icon}</Text>
            </View>

            <View style={styles.details}>
              <Text style={[styles.name, { color: colors.text }]}>
                {item.name}
              </Text>
              <Text style={[styles.meta, { color: colors.muted }]}>
                {item.category} · {item.date}
              </Text>
            </View>

            <Text
              style={[
                styles.amount,
                { color: item.type === "income" ? colors.green : colors.red },
              ]}
            >
              {item.type === "income" ? "+" : "-"} Rs.{" "}
              {item.amount.toLocaleString("en-US")}
            </Text>
          </View>
        ))}

        {filtered.length === 0 && (
          <Text style={[styles.empty, { color: colors.muted }]}>
            No transactions found.
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { padding: 20, paddingBottom: 35 },
  subtitle: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    marginTop: 7,
  },
  description: {
    fontSize: 13,
    marginTop: 7,
    marginBottom: 22,
  },
  summaryRow: { flexDirection: "row", gap: 12 },
  summaryCard: {
    flex: 1,
    padding: 17,
    borderRadius: 20,
    borderWidth: 1,
  },
  label: { fontSize: 10, fontWeight: "700" },
  summaryAmount: { fontSize: 16, fontWeight: "800", marginTop: 9 },
  filters: {
    flexDirection: "row",
    gap: 10,
    marginTop: 25,
    marginBottom: 25,
  },
  filterButton: {
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: { fontWeight: "700" },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 14,
  },
  transaction: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: { fontSize: 21 },
  details: { flex: 1, marginLeft: 12 },
  name: { fontWeight: "700", fontSize: 14 },
  meta: { fontSize: 11, marginTop: 5 },
  amount: { fontSize: 12, fontWeight: "800" },
  empty: { textAlign: "center", padding: 30 },
});
