import { db } from "@/constants/firebase";
import { useAuth } from "@/context/AuthContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useAppTheme } from "@/context/ThemeContext";
import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Budget = {
  id: string;
  category: string;
  limit: number;
  month: string;
};

type Transaction = {
  id: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
};

const categories = [
  { name: "Food", icon: "🍔" },
  { name: "Transport", icon: "🚕" },
  { name: "Shopping", icon: "🛍️" },
  { name: "Bills", icon: "💡" },
  { name: "Health", icon: "🏥" },
  { name: "Education", icon: "📚" },
  { name: "Other", icon: "📦" },
];

const currentMonth = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

export default function BudgetScreen() {
  const { isDark } = useAppTheme();
  const { user } = useAuth();
  const { formatCurrency, selectedCurrency } = useCurrency();

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [category, setCategory] = useState("Food");
  const [limit, setLimit] = useState("");

  const month = currentMonth();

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
        input: "#24364C",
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
        input: "#FFFFFF",
      };

  useEffect(() => {
    if (!user) {
      setBudgets([]);
      setTransactions([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const budgetsRef = collection(db, "users", user.uid, "budgets");
    const transactionsRef = collection(db, "users", user.uid, "transactions");

    const unsubscribeBudgets = onSnapshot(
      budgetsRef,
      (snapshot) => {
        const items = snapshot.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<Budget, "id">),
        }));

        setBudgets(items);
        setLoading(false);
      },
      (error) => {
        console.error("Budget loading error:", error);
        Alert.alert("Error", "Could not load budgets.");
        setLoading(false);
      },
    );

    const unsubscribeTransactions = onSnapshot(
      transactionsRef,
      (snapshot) => {
        const items = snapshot.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<Transaction, "id">),
        }));

        setTransactions(items);
      },
      (error) => {
        console.error("Budget transactions error:", error);
        Alert.alert("Error", "Could not load transaction data.");
      },
    );

    return () => {
      unsubscribeBudgets();
      unsubscribeTransactions();
    };
  }, [user]);

  const monthlyBudgets = useMemo(
    () => budgets.filter((item) => item.month === month),
    [budgets, month],
  );

  const budgetDetails = useMemo(
    () =>
      monthlyBudgets.map((budget) => {
        const spent = transactions
          .filter(
            (item) =>
              item.type === "expense" &&
              item.category === budget.category &&
              item.date?.startsWith(month),
          )
          .reduce((total, item) => total + Number(item.amount || 0), 0);

        const categoryInfo = categories.find(
          (item) => item.name === budget.category,
        );

        return {
          ...budget,
          spent,
          remaining: budget.limit - spent,
          icon: categoryInfo?.icon ?? "📦",
          percentage: budget.limit > 0 ? (spent / budget.limit) * 100 : 0,
        };
      }),
    [monthlyBudgets, transactions, month],
  );

  const totalBudget = budgetDetails.reduce((sum, item) => sum + item.limit, 0);

  const totalSpent = budgetDetails.reduce((sum, item) => sum + item.spent, 0);

  const remaining = totalBudget - totalSpent;

  const progress = totalBudget > 0 ? Math.min(totalSpent / totalBudget, 1) : 0;

  const saveBudget = async () => {
    const parsedLimit = Number(limit);

    if (!limit.trim() || !Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      Alert.alert("Invalid amount", "Please enter a valid budget limit.");
      return;
    }

    if (!user) {
      Alert.alert("Not logged in", "Please log in first.");
      return;
    }

    try {
      setSaving(true);

      const budgetId = `${month}_${category.toLowerCase().replace(/\s+/g, "_")}`;

      await setDoc(
        doc(db, "users", user.uid, "budgets", budgetId),
        {
          category,
          limit: parsedLimit,
          month,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      setLimit("");
      setModalVisible(false);
    } catch (error) {
      console.error("Budget save error:", error);
      Alert.alert("Error", "Could not save the budget.");
    } finally {
      setSaving(false);
    }
  };

  const openBudgetModal = () => {
    setCategory("Food");
    setLimit("");
    setModalVisible(true);
  };

  const editBudget = (item: Budget) => {
    setCategory(item.category);
    setLimit(String(item.limit));
    setModalVisible(true);
  };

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

          <Text style={styles.total}>{formatCurrency(totalBudget)}</Text>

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
              Spent: {formatCurrency(totalSpent)}
            </Text>

            <Text style={styles.cardSmall}>
              Remaining: {formatCurrency(remaining)}
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Category Budgets
          </Text>

          <Pressable
            onPress={openBudgetModal}
            style={[styles.addButton, { backgroundColor: colors.green }]}
          >
            <Text style={styles.addButtonText}>+ Add Budget</Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.green}
            style={{ marginTop: 25 }}
          />
        ) : (
          <>
            {budgetDetails.map((item) => {
              const exceeded = item.spent > item.limit;
              const percentage = Math.min(item.percentage, 100);

              return (
                <Pressable
                  key={item.id}
                  onPress={() => editBudget(item)}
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
                          {item.category}
                        </Text>

                        <Text style={[styles.small, { color: colors.muted }]}>
                          {formatCurrency(item.spent)} spent
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.limit, { color: colors.text }]}>
                      {formatCurrency(item.limit)}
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
                          width: `${percentage}%`,
                          backgroundColor: exceeded ? colors.red : colors.green,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.row}>
                    <Text style={[styles.small, { color: colors.muted }]}>
                      {Math.round(item.percentage)}% used
                    </Text>

                    <Text
                      style={[
                        styles.small,
                        { color: exceeded ? colors.red : colors.green },
                      ]}
                    >
                      {exceeded
                        ? `${formatCurrency(Math.abs(item.remaining))} over budget`
                        : `${formatCurrency(item.remaining)} left`}
                    </Text>
                  </View>
                </Pressable>
              );
            })}

            {budgetDetails.length === 0 && (
              <Text style={[styles.empty, { color: colors.muted }]}>
                No budgets added for this month yet. Tap "+ Add Budget" to
                create your first budget.
              </Text>
            )}
          </>
        )}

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

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!saving) {
            setModalVisible(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Set Monthly Budget
            </Text>

            <Text style={[styles.inputLabel, { color: colors.muted }]}>
              Category
            </Text>

            <View style={styles.categoryList}>
              {categories.map((item) => (
                <Pressable
                  key={item.name}
                  onPress={() => setCategory(item.name)}
                  style={[
                    styles.categoryButton,
                    {
                      backgroundColor:
                        category === item.name ? colors.green : colors.input,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: category === item.name ? "#FFFFFF" : colors.text,
                      fontWeight: "600",
                    }}
                  >
                    {item.icon} {item.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.inputLabel, { color: colors.muted }]}>
              Monthly limit ({selectedCurrency.symbol})
            </Text>

            <TextInput
              value={limit}
              onChangeText={setLimit}
              placeholder="Enter budget amount"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.input,
                  borderColor: colors.border,
                },
              ]}
            />

            <Pressable
              disabled={saving}
              onPress={saveBudget}
              style={[styles.saveButton, { backgroundColor: colors.green }]}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>Save Budget</Text>
              )}
            </Pressable>

            <Pressable onPress={() => setModalVisible(false)} disabled={saving}>
              <Text style={[styles.cancelText, { color: colors.muted }]}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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

  addButton: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 12,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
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

  empty: {
    textAlign: "center",
    padding: 25,
    lineHeight: 20,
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

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    padding: 20,
  },

  modalContent: {
    borderRadius: 24,
    padding: 22,
    maxHeight: "90%",
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 18,
  },

  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 9,
    marginTop: 12,
  },

  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    fontSize: 14,
  },

  categoryList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  categoryButton: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
  },

  saveButton: {
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 22,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  cancelText: {
    textAlign: "center",
    fontWeight: "700",
    padding: 14,
  },
});
