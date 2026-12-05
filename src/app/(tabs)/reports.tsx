
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "@/context/ThemeContext";

const categories = [
  { name: "Food & Drinks", amount: 12500, color: "#16A36A", icon: "🍔" },
  { name: "Shopping", amount: 8500, color: "#F4A340", icon: "🛍️" },
  { name: "Transport", amount: 6500, color: "#5685E8", icon: "🚕" },
  { name: "Bills", amount: 7000, color: "#A47AE8", icon: "💡" },
];

export default function ReportsScreen() {
  const { isDark } = useAppTheme();

  const colors = isDark
    ? {
        background: "#101B2D",
        card: "rgba(25,40,61,0.95)",
        mainCard: "#192F3D",
        text: "#F5F8FA",
        muted: "#A8B6C5",
        border: "#304357",
        green: "#27C989",
        track: "#304357",
        insightBg: "#193C37",
        insightTitle: "#27C989",
        insightText: "#B8D8CC",
        cardLabel: "#C1D4D0",
      }
    : {
        background: "#F5F8FA",
        card: "#FFFFFF",
        mainCard: "#192F3D",
        text: "#17212B",
        muted: "#687782",
        border: "#E1E9E5",
        green: "#16A36A",
        track: "#EDF1EF",
        insightBg: "#E5F3EC",
        insightTitle: "#16764F",
        insightText: "#50665C",
        cardLabel: "#C1D4D0",
      };

  const total = categories.reduce((sum, item) => sum + item.amount, 0);

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: colors.background },
      ]}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.subtitle, { color: colors.green }]}>
          YOUR FINANCIAL OVERVIEW
        </Text>

        <Text style={[styles.title, { color: colors.text }]}>
          Reports
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          Understand where your money goes.
        </Text>

        <View
          style={[
            styles.totalCard,
            { backgroundColor: colors.mainCard },
          ]}
        >
          <Text style={[styles.totalLabel, { color: colors.cardLabel }]}>
            TOTAL EXPENSES
          </Text>

          <Text style={styles.totalAmount}>
            Rs. {total.toLocaleString("en-US")}
          </Text>

          <Text style={[styles.totalNote, { color: colors.cardLabel }]}>
            This month's sample spending
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Spending by Category
        </Text>

        {categories.map((item) => {
          const percentage = (item.amount / total) * 100;

          return (
            <View
              key={item.name}
              style={[
                styles.categoryCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.categoryRow}>
                <View style={styles.categoryInfo}>
                  <Text style={styles.icon}>{item.icon}</Text>

                  <Text
                    style={[
                      styles.categoryName,
                      { color: colors.text },
                    ]}
                  >
                    {item.name}
                  </Text>
                </View>

                <Text style={[styles.amount, { color: colors.text }]}>
                  Rs. {item.amount.toLocaleString("en-US")}
                </Text>
              </View>

              <View
                style={[
                  styles.track,
                  { backgroundColor: colors.track },
                ]}
              >
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${percentage}%`,
                      backgroundColor: item.color,
                    },
                  ]}
                />
              </View>

              <Text
                style={[
                  styles.percentage,
                  { color: colors.muted },
                ]}
              >
                {percentage.toFixed(1)}% of expenses
              </Text>
            </View>
          );
        })}

        <View
          style={[
            styles.insightCard,
            { backgroundColor: colors.insightBg },
          ]}
        >
          <Text
            style={[
              styles.insightTitle,
              { color: colors.insightTitle },
            ]}
          >
            💡 Spending Insight
          </Text>

          <Text
            style={[
              styles.insightText,
              { color: colors.insightText },
            ]}
          >
            Food & Drinks is your highest spending category in this sample
            report. Review your daily expenses to find more savings.
          </Text>
        </View>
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
  },

  description: {
    fontSize: 13,
    marginTop: 7,
    marginBottom: 22,
  },

  totalCard: {
    borderRadius: 24,
    padding: 23,
    marginBottom: 28,
  },

  totalLabel: {
    fontSize: 11,
    fontWeight: "700",
  },

  totalAmount: {
    color: "white",
    fontSize: 30,
    fontWeight: "800",
    marginTop: 12,
  },

  totalNote: {
    fontSize: 11,
    marginTop: 8,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 15,
  },

  categoryCard: {
    borderRadius: 19,
    padding: 17,
    marginBottom: 12,
    borderWidth: 1,
  },

  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  categoryInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  icon: { fontSize: 21 },

  categoryName: {
    fontSize: 13,
    fontWeight: "700",
  },

  amount: {
    fontSize: 12,
    fontWeight: "700",
  },

  track: {
    height: 8,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 15,
  },

  fill: {
    height: "100%",
    borderRadius: 10,
  },

  percentage: {
    fontSize: 10,
    marginTop: 7,
  },

  insightCard: {
    padding: 18,
    borderRadius: 18,
    marginTop: 12,
  },

  insightTitle: {
    fontWeight: "800",
    marginBottom: 7,
  },

  insightText: {
    fontSize: 12,
    lineHeight: 19,
  },
});
