import { useAppTheme } from "@/context/ThemeContext";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const budgets = [
  { icon: "🍔", name: "Food & Drinks", spent: 12500, limit: 20000 },
  { icon: "🚕", name: "Transport", spent: 6500, limit: 10000 },
  { icon: "🛍️", name: "Shopping", spent: 8500, limit: 15000 },
  { icon: "🎬", name: "Entertainment", spent: 3000, limit: 8000 },
  { icon: "💡", name: "Bills & Utilities", spent: 7000, limit: 12000 },
];

export default function BudgetScreen() {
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
        red: "#FF7373",
        progressBg: "#304357",
        tipBg: "#193C37",
        tipText: "#27C989",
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
        red: "#E45D68",
        progressBg: "#E5EBE8",
        tipBg: "#E5F3EC",
        tipText: "#16764F",
        cardLabel: "#C1D4D0",
      };

  const totalBudget = budgets.reduce((sum, item) => sum + item.limit, 0);
  const totalSpent = budgets.reduce((sum, item) => sum + item.spent, 0);
  const remaining = totalBudget - totalSpent;
  const progress = totalSpent / totalBudget;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.subtitle, { color: colors.green }]}>
          PLAN YOUR MONEY
        </Text>

        <Text style={[styles.title, { color: colors.text }]}>My Budget</Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          Keep your spending under control.
        </Text>

        <View style={[styles.mainCard, { backgroundColor: colors.mainCard }]}>
          <Text style={[styles.cardLabel, { color: colors.cardLabel }]}>
            TOTAL MONTHLY BUDGET
          </Text>

          <Text style={styles.total}>
            Rs. {totalBudget.toLocaleString("en-US")}
          </Text>

          <View
            style={[
              styles.progressBackground,
              { backgroundColor: colors.progressBg },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress * 100}%`,
                  backgroundColor: colors.green,
                },
              ]}
            />
          </View>

          <View style={styles.row}>
            <Text style={styles.cardSmall}>
              Spent: Rs. {totalSpent.toLocaleString("en-US")}
            </Text>

            <Text style={styles.cardSmall}>
              Remaining: Rs. {remaining.toLocaleString("en-US")}
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Category Budgets
        </Text>

        {budgets.map((item) => {
          const percentage = Math.min(item.spent / item.limit, 1);
          const exceeded = item.spent > item.limit;

          return (
            <View
              key={item.name}
              style={[
                styles.budgetCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.row}>
                <View style={styles.category}>
                  <Text style={styles.icon}>{item.icon}</Text>

                  <View>
                    <Text style={[styles.name, { color: colors.text }]}>
                      {item.name}
                    </Text>

                    <Text style={[styles.small, { color: colors.muted }]}>
                      Rs. {item.spent.toLocaleString("en-US")} spent
                    </Text>
                  </View>
                </View>

                <Text style={[styles.limit, { color: colors.text }]}>
                  Rs. {item.limit.toLocaleString("en-US")}
                </Text>
              </View>

              <View
                style={[
                  styles.progressBackground,
                  { backgroundColor: colors.progressBg },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${percentage * 100}%`,
                      backgroundColor: exceeded ? colors.red : colors.green,
                    },
                  ]}
                />
              </View>

              <Text style={[styles.small, { color: colors.muted }]}>
                {Math.round((item.spent / item.limit) * 100)}% used
              </Text>
            </View>
          );
        })}

        <View style={[styles.tipCard, { backgroundColor: colors.tipBg }]}>
          <Text style={[styles.tipTitle, { color: colors.tipText }]}>
            💡 Budget Tip
          </Text>

          <Text style={[styles.small, { color: colors.muted }]}>
            Try to keep your spending within your monthly budget to grow your
            savings.
          </Text>
        </View>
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

  mainCard: {
    borderRadius: 24,
    padding: 22,
    marginBottom: 28,
  },

  cardLabel: {
    fontSize: 11,
    fontWeight: "700",
  },

  total: {
    color: "white",
    fontSize: 29,
    fontWeight: "800",
    marginTop: 10,
    marginBottom: 22,
  },

  progressBackground: {
    height: 9,
    borderRadius: 10,
    overflow: "hidden",
    marginVertical: 12,
  },

  progressFill: {
    height: "100%",
    borderRadius: 10,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardSmall: {
    color: "#E0EAE7",
    fontSize: 11,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 15,
  },

  budgetCard: {
    borderRadius: 19,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },

  category: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  icon: { fontSize: 24 },

  name: {
    fontWeight: "700",
    fontSize: 14,
  },

  small: {
    fontSize: 11,
    marginTop: 5,
  },

  limit: {
    fontWeight: "700",
    fontSize: 12,
  },

  tipCard: {
    padding: 18,
    borderRadius: 18,
    marginTop: 12,
  },

  tipTitle: {
    fontWeight: "800",
    marginBottom: 6,
  },
});
