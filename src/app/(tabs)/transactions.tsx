
import { db } from "@/constants/firebase";
import { useAuth } from "@/context/AuthContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useAppTheme } from "@/context/ThemeContext";
import { useRouter } from "expo-router";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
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

type Transaction = {
  id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
};

const categories = [
  "Food",
  "Transport",
  "Shopping",
  "Salary",
  "Bills",
  "Health",
  "Education",
  "Other",
];

const today = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function TransactionsScreen() {
  const router = useRouter();

  const { isDark } = useAppTheme();
  const { user } = useAuth();
  const { formatCurrency, selectedCurrency } = useCurrency();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState("All");
  const [period, setPeriod] = useState<"Daily" | "Monthly">("Daily");
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [category, setCategory] = useState("Food");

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
        input: "#24364C",
        scannerBg: "#183B35",
        scannerTitle: "#65DDB0",
        scannerDescription: "#B1D8C9",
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
        input: "#F5F8FA",
        scannerBg: "#E3F5EB",
        scannerTitle: "#137A50",
        scannerDescription: "#547568",
      };

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }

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
        console.error("Transactions loading error:", error);
        Alert.alert("Error", "Could not load transactions.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const selectedTransactions = useMemo(() => {
    const currentDate = today();
    const currentMonth = currentDate.slice(0, 7);

    return transactions.filter((item) => {
      const matchesPeriod =
        period === "Daily"
          ? item.date === currentDate
          : item.date?.startsWith(currentMonth);

      const matchesFilter =
        filter === "All" || item.type === filter.toLowerCase();

      return matchesPeriod && matchesFilter;
    });
  }, [transactions, period, filter]);

  const totalIncome = selectedTransactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const totalExpenses = selectedTransactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  const saveTransaction = async () => {
    const parsedAmount = Number(amount);

    if (!title.trim()) {
      Alert.alert("Missing details", "Please enter a transaction title.");
      return;
    }

    if (
      !amount.trim() ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0
    ) {
      Alert.alert("Invalid amount", "Please enter a valid amount.");
      return;
    }

    if (!user) {
      Alert.alert("Not logged in", "Please log in first.");
      return;
    }

    try {
      setSaving(true);

      await addDoc(
        collection(db, "users", user.uid, "transactions"),
        {
          title: title.trim(),
          amount: parsedAmount,
          type,
          category,
          date: today(),
          createdAt: serverTimestamp(),
        }
      );

      setTitle("");
      setAmount("");
      setType("expense");
      setCategory("Food");
      setModalVisible(false);
    } catch (error) {
      console.error("Transaction save error:", error);
      Alert.alert("Error", "Could not save the transaction.");
    } finally {
      setSaving(false);
    }
  };

  const closeModal = () => {
    if (saving) return;
    setModalVisible(false);
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: colors.background },
      ]}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.subtitle, { color: colors.green }]}>
          MANAGE YOUR MONEY
        </Text>

        <Text style={[styles.title, { color: colors.text }]}>
          Transactions
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          Your income and expenses in one place.
        </Text>

        <View style={styles.periodRow}>
          {(["Daily", "Monthly"] as const).map((item) => (
            <Pressable
              key={item}
              onPress={() => setPeriod(item)}
              style={[
                styles.periodButton,
                {
                  backgroundColor:
                    period === item ? colors.activeBg : colors.card,
                  borderColor:
                    period === item ? colors.activeBg : colors.border,
                },
              ]}
            >
              <Text
                style={{
                  color: period === item ? "#FFFFFF" : colors.muted,
                  fontWeight: "700",
                }}
              >
                {item}
              </Text>
            </Pressable>
          ))}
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
            <Text style={[styles.label, { color: colors.muted }]}>
              TOTAL INCOME
            </Text>

            <Text style={[styles.summaryAmount, { color: colors.green }]}>
              {formatCurrency(totalIncome)}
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
            <Text style={[styles.label, { color: colors.muted }]}>
              TOTAL EXPENSES
            </Text>

            <Text style={[styles.summaryAmount, { color: colors.red }]}>
              {formatCurrency(totalExpenses)}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => setModalVisible(true)}
          style={[
            styles.addButton,
            { backgroundColor: colors.activeBg },
          ]}
        >
          <Text style={styles.addButtonText}>
            + Add Transaction
          </Text>
        </Pressable>

        {/* SMART RECEIPT SCANNER */}
        <Pressable
          onPress={() => router.push("/receipt-scanner")}
          style={[
            styles.scannerButton,
            { backgroundColor: colors.scannerBg },
          ]}
        >
          <View style={styles.scannerIconBox}>
            <Text style={styles.scannerIcon}>🧾</Text>
          </View>

          <View style={styles.scannerInfo}>
            <Text
              style={[
                styles.scannerTitle,
                { color: colors.scannerTitle },
              ]}
            >
              Smart Receipt Scanner
            </Text>

            <Text
              style={[
                styles.scannerDescription,
                { color: colors.scannerDescription },
              ]}
            >
              Scan a receipt and record your expense easily
            </Text>
          </View>

          <Text
            style={[
              styles.scannerArrow,
              { color: colors.scannerTitle },
            ]}
          >
            →
          </Text>
        </Pressable>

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
          {period === "Daily"
            ? "Today's Activity"
            : "This Month's Activity"}
        </Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.green}
            style={{ marginTop: 25 }}
          />
        ) : (
          <>
            {selectedTransactions.map((item) => (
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
                    styles.iconBox,
                    { backgroundColor: colors.iconBg },
                  ]}
                >
                  <Text style={styles.icon}>
                    {item.type === "income" ? "💰" : "💸"}
                  </Text>
                </View>

                <View style={styles.details}>
                  <Text style={[styles.name, { color: colors.text }]}>
                    {item.title}
                  </Text>

                  <Text style={[styles.meta, { color: colors.muted }]}>
                    {item.category} · {item.date}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.amount,
                    {
                      color:
                        item.type === "income"
                          ? colors.green
                          : colors.red,
                    },
                  ]}
                >
                  {item.type === "income" ? "+" : "-"}{" "}
                  {formatCurrency(item.amount)}
                </Text>
              </View>
            ))}

            {selectedTransactions.length === 0 && (
              <Text style={[styles.empty, { color: colors.muted }]}>
                No transactions found for this period.
              </Text>
            )}
          </>
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.card },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Add Transaction
            </Text>

            <Text style={[styles.inputLabel, { color: colors.muted }]}>
              Transaction title
            </Text>

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Grocery shopping"
              placeholderTextColor={colors.muted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.input,
                  borderColor: colors.border,
                },
              ]}
            />

            <Text style={[styles.inputLabel, { color: colors.muted }]}>
              Amount ({selectedCurrency.symbol})
            </Text>

            <TextInput
              value={amount}
              onChangeText={setAmount}
              placeholder="Enter amount"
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

            <Text style={[styles.inputLabel, { color: colors.muted }]}>
              Transaction type
            </Text>

            <View style={styles.choiceRow}>
              {(["income", "expense"] as const).map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setType(item)}
                  style={[
                    styles.choiceButton,
                    {
                      backgroundColor:
                        type === item
                          ? item === "income"
                            ? colors.green
                            : colors.red
                          : colors.input,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: type === item ? "#FFFFFF" : colors.text,
                      fontWeight: "700",
                    }}
                  >
                    {item === "income" ? "Income" : "Expense"}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.inputLabel, { color: colors.muted }]}>
              Category
            </Text>

            <View style={styles.categoryList}>
              {categories.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[
                    styles.categoryButton,
                    {
                      backgroundColor:
                        category === item ? colors.activeBg : colors.input,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color:
                        category === item ? "#FFFFFF" : colors.text,
                      fontWeight: "600",
                    }}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              disabled={saving}
              onPress={saveTransaction}
              style={[
                styles.saveButton,
                { backgroundColor: colors.activeBg },
              ]}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>
                  Save Transaction
                </Text>
              )}
            </Pressable>

            <Pressable onPress={closeModal} disabled={saving}>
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
  safeArea: {
    flex: 1,
  },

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

  periodRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },

  periodButton: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },

  summaryRow: {
    flexDirection: "row",
    gap: 12,
  },

  summaryCard: {
    flex: 1,
    padding: 17,
    borderRadius: 20,
    borderWidth: 1,
  },

  label: {
    fontSize: 10,
    fontWeight: "700",
  },

  summaryAmount: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 9,
  },

  addButton: {
    padding: 15,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 20,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
  },

  scannerButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 18,
    marginTop: 14,
    marginBottom: 5,
    gap: 12,
  },

  scannerIconBox: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },

  scannerIcon: {
    fontSize: 27,
  },

  scannerInfo: {
    flex: 1,
  },

  scannerTitle: {
    fontSize: 14,
    fontWeight: "800",
  },

  scannerDescription: {
    fontSize: 11,
    marginTop: 5,
    lineHeight: 16,
  },

  scannerArrow: {
    fontSize: 24,
    fontWeight: "700",
  },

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

  filterText: {
    fontWeight: "700",
  },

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

  icon: {
    fontSize: 21,
  },

  details: {
    flex: 1,
    marginLeft: 12,
  },

  name: {
    fontWeight: "700",
    fontSize: 14,
  },

  meta: {
    fontSize: 11,
    marginTop: 5,
  },

  amount: {
    fontSize: 12,
    fontWeight: "800",
  },

  empty: {
    textAlign: "center",
    padding: 30,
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
    marginBottom: 7,
    marginTop: 10,
  },

  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    fontSize: 14,
  },

  choiceRow: {
    flexDirection: "row",
    gap: 10,
  },

  choiceButton: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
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
