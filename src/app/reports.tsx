import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const categories = [
  { name: "Food & Drinks", amount: 12500, color: "#16A36A", icon: "🍔" },
  { name: "Shopping", amount: 8500, color: "#F4A340", icon: "🛍️" },
  { name: "Transport", amount: 6500, color: "#5685E8", icon: "🚕" },
  { name: "Bills", amount: 7000, color: "#A47AE8", icon: "💡" },
];

export default function ReportsScreen() {
  const total = categories.reduce((sum, item) => sum + item.amount, 0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.subtitle}>YOUR FINANCIAL OVERVIEW</Text>
        <Text style={styles.title}>Reports</Text>
        <Text style={styles.description}>
          Understand where your money goes.
        </Text>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>TOTAL EXPENSES</Text>
          <Text style={styles.totalAmount}>
            Rs. {total.toLocaleString("en-US")}
          </Text>
          <Text style={styles.totalNote}>This month's sample spending</Text>
        </View>

        <Text style={styles.sectionTitle}>Spending by Category</Text>

        {categories.map((item) => {
          const percentage = (item.amount / total) * 100;

          return (
            <View key={item.name} style={styles.categoryCard}>
              <View style={styles.categoryRow}>
                <View style={styles.categoryInfo}>
                  <Text style={styles.icon}>{item.icon}</Text>
                  <Text style={styles.categoryName}>{item.name}</Text>
                </View>
                <Text style={styles.amount}>
                  Rs. {item.amount.toLocaleString("en-US")}
                </Text>
              </View>

              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    { width: `${percentage}%`, backgroundColor: item.color },
                  ]}
                />
              </View>

              <Text style={styles.percentage}>
                {percentage.toFixed(1)}% of expenses
              </Text>
            </View>
          );
        })}

        <View style={styles.insightCard}>
          <Text style={styles.insightTitle}>💡 Spending Insight</Text>
          <Text style={styles.insightText}>
            Food & Drinks is your highest spending category in this sample
            report. Review your daily expenses to find more savings.
          </Text>
        </View>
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
  title: { color: "#17212B", fontSize: 28, fontWeight: "800", marginTop: 7 },
  description: {
    color: "#687782",
    fontSize: 13,
    marginTop: 7,
    marginBottom: 22,
  },
  totalCard: {
    backgroundColor: "#192F3D",
    borderRadius: 24,
    padding: 23,
    marginBottom: 28,
  },
  totalLabel: { color: "#C1D4D0", fontSize: 11, fontWeight: "700" },
  totalAmount: {
    color: "white",
    fontSize: 30,
    fontWeight: "800",
    marginTop: 12,
  },
  totalNote: { color: "#C1D4D0", fontSize: 11, marginTop: 8 },
  sectionTitle: {
    color: "#17212B",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 15,
  },
  categoryCard: {
    backgroundColor: "white",
    borderRadius: 19,
    padding: 17,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E1E9E5",
  },
  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryInfo: { flexDirection: "row", alignItems: "center", gap: 10 },
  icon: { fontSize: 21 },
  categoryName: { color: "#17212B", fontSize: 13, fontWeight: "700" },
  amount: { color: "#17212B", fontSize: 12, fontWeight: "700" },
  track: {
    height: 8,
    backgroundColor: "#EDF1EF",
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 15,
  },
  fill: { height: "100%", borderRadius: 10 },
  percentage: { color: "#687782", fontSize: 10, marginTop: 7 },
  insightCard: {
    backgroundColor: "#E5F3EC",
    padding: 18,
    borderRadius: 18,
    marginTop: 12,
  },
  insightTitle: { color: "#16764F", fontWeight: "800", marginBottom: 7 },
  insightText: { color: "#50665C", fontSize: 12, lineHeight: 19 },
});
