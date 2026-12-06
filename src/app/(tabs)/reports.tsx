
import { db } from "@/constants/firebase";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Transaction = {
  id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
};

const categoryDetails: Record<
  string,
  { name: string; icon: string; color: string }
> = {
  Food: { name: "Food & Drinks", icon: "🍔", color: "#16A36A" },
  Transport: { name: "Transport", icon: "🚕", color: "#5685E8" },
  Shopping: { name: "Shopping", icon: "🛍️", color: "#F4A340" },
  Bills: { name: "Bills", icon: "💡", color: "#A47AE8" },
  Health: { name: "Health", icon: "🏥", color: "#E56C91" },
  Education: { name: "Education", icon: "📚", color: "#D49A35" },
  Other: { name: "Other", icon: "📦", color: "#8295A8" },
  Salary: { name: "Salary", icon: "💰", color: "#16A36A" },
};

const formatAmount = (amount: number) =>
  `Rs. ${amount.toLocaleString("en-US")}`;

export default function ReportsScreen() {
  const { isDark } = useAppTheme();
  const { user } = useAuth();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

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

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(false);

    const transactionsRef = collection(
      db,
      "users",
      user.uid,
      "transactions",
    );

    const unsubscribe = onSnapshot(
      transactionsRef,
      (snapshot) => {
        const items = snapshot.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<Transaction, "id">),
        }));

        setTransactions(items);
        setLoading(false);
      },
      (error) => {
        console.error("Reports loading error:", error);
        setLoadError(true);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user]);

  const monthlyTransactions = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const currentMonth = `${year}-${month}`;

    return transactions.filter((item) =>
      item.date?.startsWith(currentMonth),
    );
  }, [transactions]);

  const expenses = monthlyTransactions.filter(
    (item) => item.type === "expense",
  );

  const totalExpenses = expenses.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0,
  );

  const categoryTotals = useMemo(() => {
    const totals: Record<string, number> = {};

    expenses.forEach((item) => {
      const category = item.category || "Other";
      totals[category] =
        (totals[category] || 0) + (Number(item.amount) || 0);
    });

    return Object.entries(totals)
      .map(([category, amount]) => ({
        category,
        amount,
        ...(
          categoryDetails[category] || {
            name: category,
            icon: "📦",
            color: "#8295A8",
          }
        ),
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses]);

  const highestCategory = categoryTotals[0];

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
            {formatAmount(totalExpenses)}
          </Text>

          <Text style={[styles.totalNote, { color: colors.cardLabel }]}>
            This month's expenses
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Spending by Category
        </Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.green}
            style={{ marginTop: 25 }}
          />
        ) : loadError ? (
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            Could not load reports. Please check your connection.
          </Text>
        ) : categoryTotals.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            No expenses found for this month. Add an expense in
            Transactions to see your report.
          </Text>
        ) : (
          categoryTotals.map((item) => {
            const percentage =
              totalExpenses > 0
                ? (item.amount / totalExpenses) * 100
                : 0;

            return (
              <View
                key={item.category}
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
                    {formatAmount(item.amount)}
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
          })
        )}

        {!loading && !loadError && highestCategory && (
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
              {highestCategory.name} is your highest spending
              category this month, with{" "}
              {formatAmount(highestCategory.amount)} in expenses.
              Review your spending to find opportunities to save.
            </Text>
          </View>
        )}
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

  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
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
