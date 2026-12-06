
import { db } from "@/constants/firebase";
import { useAuth } from "@/context/AuthContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useAppTheme } from "@/context/ThemeContext";
import { useRouter } from "expo-router";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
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

const formatDate = (dateString: string) => {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();

  if (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  ) {
    return "Today";
  }

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  ) {
    return "Yesterday";
  }

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
};

export default function HomeScreen() {
  const { isDark: darkMode, toggleTheme } = useAppTheme();
  const { user } = useAuth();
  const { formatCurrency } = useCurrency();
  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const transactionsRef = collection(
      db,
      "users",
      user.uid,
      "transactions"
    );

    const transactionsQuery = query(
      transactionsRef,
      orderBy("date", "desc")
    );

    const unsubscribe = onSnapshot(
      transactionsQuery,
      (snapshot) => {
        const items = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Transaction, "id">),
        }));

        setTransactions(items);
        setLoading(false);
      },
      (error) => {
        console.error("Dashboard transactions error:", error);
        Alert.alert("Error", "Could not load dashboard transactions.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const { totalIncome, totalExpenses, balance, recentTransactions } =
    useMemo(() => {
      const income = transactions
        .filter((item) => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

      const expenses = transactions
        .filter((item) => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

      return {
        totalIncome: income,
        totalExpenses: expenses,
        balance: income - expenses,
        recentTransactions: [...transactions]
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, 3),
      };
    }, [transactions]);

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={true}
        keyboardShouldPersistTaps="handled"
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
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={styles.themeIcon}>
              {darkMode ? "☀️" : "🌙"}
            </Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.balanceCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.cardLabel, { color: colors.muted }]}>
            TOTAL BALANCE
          </Text>

          {loading ? (
            <ActivityIndicator
              color={colors.green}
              style={{
                alignSelf: "flex-start",
                marginTop: 18,
              }}
            />
          ) : (
            <Text
              style={[
                styles.balance,
                {
                  color: balance < 0 ? colors.red : colors.text,
                },
              ]}
            >
              {formatCurrency(balance)}
            </Text>
          )}

          <View style={styles.balanceFooter}>
            <Text style={[styles.cardLabel, { color: colors.muted }]}>
              Your available balance
            </Text>

            <Text style={{ color: colors.green, fontWeight: "700" }}>
              {transactions.length} transactions
            </Text>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={styles.summaryIcon}>↙️</Text>

            <Text style={[styles.cardLabel, { color: colors.muted }]}>
              TOTAL INCOME
            </Text>

            <Text style={[styles.summaryAmount, { color: colors.green }]}>
              {loading ? "Loading..." : formatCurrency(totalIncome)}
            </Text>
          </View>

          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={styles.summaryIcon}>↗️</Text>

            <Text style={[styles.cardLabel, { color: colors.muted }]}>
              TOTAL EXPENSES
            </Text>

            <Text style={[styles.summaryAmount, { color: colors.red }]}>
              {loading ? "Loading..." : formatCurrency(totalExpenses)}
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Recent Transactions
          </Text>

          <Pressable
            onPress={() => router.navigate("/(tabs)/transactions")}
          >
            <Text style={{ color: colors.green, fontWeight: "700" }}>
              See all
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.green}
            style={{ marginTop: 20 }}
          />
        ) : (
          <>
            {recentTransactions.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.transaction,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.transactionIcon,
                    { backgroundColor: colors.background },
                  ]}
                >
                  <Text style={{ fontSize: 22 }}>
                    {item.type === "income" ? "💰" : "💸"}
                  </Text>
                </View>

                <View style={styles.transactionInfo}>
                  <Text
                    style={[
                      styles.transactionName,
                      { color: colors.text },
                    ]}
                  >
                    {item.title}
                  </Text>

                  <Text style={[styles.cardLabel, { color: colors.muted }]}>
                    {item.category} · {formatDate(item.date)}
                  </Text>
                </View>

                <Text
                  style={{
                    color:
                      item.type === "income" ? colors.green : colors.red,
                    fontWeight: "700",
                  }}
                >
                  {item.type === "income" ? "+" : "-"}{" "}
                  {formatCurrency(item.amount)}
                </Text>
              </View>
            ))}

            {recentTransactions.length === 0 && (
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                No transactions yet. Add your first transaction!
              </Text>
            )}
          </>
        )}

        <View
          style={[
            styles.tipCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={{ fontSize: 22 }}>💡</Text>

          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.transactionName,
                { color: colors.text },
              ]}
            >
              Smart Saving Tip
            </Text>

            <Text
              style={{
                color: colors.muted,
                fontSize: 12,
                marginTop: 4,
              }}
            >
              Track your daily expenses to improve your savings.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    minHeight: 0,
  },

  scrollView: {
    flex: 1,
    minHeight: 0,
  },

  content: {
    padding: 20,
    paddingBottom: 140,
    flexGrow: 1,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  greeting: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  heading: {
    fontSize: 28,
    fontWeight: "800",
    marginTop: 5,
  },

  themeButton: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },

  themeIcon: {
    fontSize: 21,
  },

  balanceCard: {
    borderRadius: 25,
    padding: 24,
    borderWidth: 1,
    marginBottom: 18,
  },

  cardLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
  },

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

  summaryRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 30,
  },

  summaryCard: {
    flex: 1,
    borderRadius: 20,
    padding: 17,
    borderWidth: 1,
  },

  summaryIcon: {
    fontSize: 21,
    marginBottom: 12,
  },

  summaryAmount: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 9,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },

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

  transactionInfo: {
    flex: 1,
    marginLeft: 12,
    gap: 5,
  },

  transactionName: {
    fontSize: 14,
    fontWeight: "700",
  },

  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 17,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 12,
  },

  emptyText: {
    textAlign: "center",
    padding: 25,
    fontSize: 13,
  },
});
