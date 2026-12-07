
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { Stack, useRouter } from "expo-router";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { db } from "@/constants/firebase";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";

const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Salary",
  "Bills",
  "Health",
  "Education",
  "Other",
];

const MAX_IMAGE_BYTES = 700 * 1024;

function detectCategory(text: string) {
  const value = text.toLowerCase();

  if (/restaurant|cafe|food|grocery|supermarket|pizza|hotel|bakery/.test(value))
    return "Food";

  if (/fuel|petrol|diesel|uber|pickme|taxi|bus|train/.test(value))
    return "Transport";

  if (/clothing|fashion|shoe|shopping|mall/.test(value))
    return "Shopping";

  if (/electricity|water bill|internet|telephone|utility/.test(value))
    return "Bills";

  if (/pharmacy|hospital|medical|clinic/.test(value))
    return "Health";

  if (/school|bookshop|education|tuition/.test(value))
    return "Education";

  return "Other";
}

function normalizeOcrLine(value: string) {
  return value
    .replace(/[ＯО]/g, "0")
    .replace(/[Il|]/g, "1")
    .replace(/Ｂ/g, "8")
    .replace(/\s+/g, " ")
    .trim();
}

function extractAmounts(value: string) {
  const line = normalizeOcrLine(value);

  const matches = [
    ...line.matchAll(
      /(?:LKR|RS\.?|රු\.?|₨)?\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)/gi,
    ),
  ];

  return matches
    .map((match) => Number(match[1].replace(/,/g, "")))
    .filter((amount) => Number.isFinite(amount) && amount > 0);
}

function detectTotal(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const strongLabels = [
    /grand\s*total/i,
    /net\s*(?:total|amount|payable)/i,
    /total\s*(?:amount|due|payable|bill|sales)/i,
    /amount\s*(?:due|payable|to\s*pay)/i,
    /balance\s*due/i,
    /final\s*amount/i,
    /invoice\s*total/i,
  ];

  const totalLabel = /\btotal\b|\bttl\b/i;

  const excluded =
    /sub\s*total|subtotal|tax|vat|discount|cash\s*(?:tendered|received)|change|tendered|savings|points|phone|telephone|invoice\s*(?:no|number)|receipt\s*(?:no|number)|date|time|qty|quantity|price\s*\/\s*unit/i;

  const candidates: Array<{ amount: number; score: number }> = [];

  const addCandidates = (line: string, score: number) => {
    const amounts = extractAmounts(line);

    if (!amounts.length) return;

    candidates.push({
      amount: amounts[amounts.length - 1],
      score,
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const current = lines[i];
    const next = lines[i + 1] || "";
    const next2 = lines[i + 2] || "";

    if (excluded.test(current)) continue;

    const strongPattern = strongLabels.find((pattern) =>
      pattern.test(current),
    );

    if (strongPattern) {
      const score = /grand/i.test(strongPattern.source) ? 140 : 120;
      const beforeCount = candidates.length;

      addCandidates(current, score);

      if (candidates.length === beforeCount) {
        if (next && !excluded.test(next)) {
          addCandidates(next, score - 10);
        }

        if (
          candidates.length === beforeCount &&
          next2 &&
          !excluded.test(next2)
        ) {
          addCandidates(next2, score - 20);
        }
      }

      continue;
    }

    if (totalLabel.test(current) && !excluded.test(current)) {
      const beforeCount = candidates.length;

      addCandidates(current, 100);

      if (candidates.length === beforeCount && next && !excluded.test(next)) {
        addCandidates(next, 90);
      }

      if (
        candidates.length === beforeCount &&
        next2 &&
        !excluded.test(next2)
      ) {
        addCandidates(next2, 80);
      }
    }
  }

  if (!candidates.length) return "";

  candidates.sort((a, b) => b.score - a.score);

  const best = candidates[0];

  if (best.amount < 1) return "";

  return best.amount.toFixed(2);
}

async function makeOcrReadyImage(uri: string) {
  const sizes = [1600, 1400, 1200, 1000, 850];
  const qualities = [0.72, 0.62, 0.52, 0.42, 0.34];

  for (const width of sizes) {
    for (const quality of qualities) {
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width } }],
        {
          compress: quality,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        },
      );

      if (!result.base64) continue;

      const estimatedBytes = Math.floor(
        (result.base64.length * 3) / 4,
      );

      if (estimatedBytes <= MAX_IMAGE_BYTES) {
        return {
          uri: result.uri,
          base64: result.base64,
          bytes: estimatedBytes,
        };
      }
    }
  }

  throw new Error(
    "Could not compress this receipt below 700 KB. Please crop closer to the receipt and try again.",
  );
}

export default function ReceiptScannerScreen() {
  const router = useRouter();
  const { isDark } = useAppTheme();
  const { user } = useAuth();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [receiptText, setReceiptText] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Other");
  const [imageSizeLabel, setImageSizeLabel] = useState("");

  const colors = isDark
    ? {
        background: "#101B2D",
        card: "#19283D",
        text: "#F5F8FA",
        muted: "#A8B6C5",
        border: "#304357",
        green: "#27C989",
        input: "#101B2D",
      }
    : {
        background: "#F5F8FA",
        card: "#FFFFFF",
        text: "#17212B",
        muted: "#687782",
        border: "#E1E9E5",
        green: "#16A36A",
        input: "#F5F8FA",
      };

  const acceptPickedImage = (uri: string) => {
    setImageUri(uri);
    setScanned(false);
    setReceiptText("");
    setAmount("");
    setCategory("Other");
    setImageSizeLabel("");
  };

  const takePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Camera permission",
          "Please allow camera access to scan receipts.",
        );
        return;
      }

      setLoading(true);

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets.length > 0) {
        acceptPickedImage(result.assets[0].uri);
      }
    } catch {
      Alert.alert("Error", "Could not open camera.");
    } finally {
      setLoading(false);
    }
  };

  const chooseFromGallery = async () => {
    try {
      setLoading(true);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets.length > 0) {
        acceptPickedImage(result.assets[0].uri);
      }
    } catch {
      Alert.alert("Error", "Could not select image.");
    } finally {
      setLoading(false);
    }
  };

  const scanReceipt = async () => {
    if (!imageUri) return;

    const apiKey = process.env.EXPO_PUBLIC_OCR_SPACE_API_KEY;

    if (!apiKey) {
      Alert.alert(
        "API key missing",
        "Please add EXPO_PUBLIC_OCR_SPACE_API_KEY to your .env file and restart Expo.",
      );
      return;
    }

    try {
      setLoading(true);

      const compressed = await makeOcrReadyImage(imageUri);

      setImageUri(compressed.uri);

      setImageSizeLabel(
        `${(compressed.bytes / 1024).toFixed(0)} KB`,
      );

      const formData = new FormData();

      formData.append(
        "base64Image",
        `data:image/jpeg;base64,${compressed.base64}`,
      );

      formData.append("language", "eng");
      formData.append("isOverlayRequired", "false");
      formData.append("detectOrientation", "true");
      formData.append("scale", "true");
      formData.append("isTable", "true");

      // Engine 3 is optimized for table and receipt recognition.
      formData.append("OCREngine", "3");

      const response = await fetch(
        "https://api.ocr.space/parse/image",
        {
          method: "POST",
          headers: {
            apikey: apiKey,
            Accept: "application/json",
          },
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error(
          `OCR request failed (${response.status}). Please try again.`,
        );
      }

      const result = await response.json();

      if (result.IsErroredOnProcessing) {
        const message = Array.isArray(result.ErrorMessage)
          ? result.ErrorMessage.join("\n")
          : result.ErrorMessage || "Could not read this receipt.";

        throw new Error(message);
      }

      const extractedText = (result.ParsedResults || [])
        .map((page: any) => page.ParsedText || "")
        .join("\n")
        .trim();

      if (!extractedText) {
        throw new Error(
          "No text found. Try taking a clearer receipt photo.",
        );
      }

      const detectedAmount = detectTotal(extractedText);
      const detectedCategory = detectCategory(extractedText);

      setReceiptText(extractedText);
      setAmount(detectedAmount);
      setCategory(detectedCategory);
      setScanned(true);

      if (!detectedAmount) {
        Alert.alert(
          "Receipt scanned",
          "Text was recognized, but the total amount could not be identified. Please enter it manually.",
        );
      }
    } catch (error: any) {
      Alert.alert(
        "Scan failed",
        error?.message || "Something went wrong while scanning.",
      );
    } finally {
      setLoading(false);
    }
  };

  const saveExpense = async () => {
    if (!user?.uid) {
      Alert.alert(
        "Not signed in",
        "Please sign in and try again.",
      );
      return;
    }

    const numericAmount = Number(amount.replace(/,/g, ""));

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      Alert.alert(
        "Invalid amount",
        "Please enter a valid receipt amount.",
      );
      return;
    }

    try {
      setLoading(true);

      const now = new Date();

      const date = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
      ].join("-");

      await addDoc(
        collection(db, "users", user.uid, "transactions"),
        {
          title: "Scanned receipt",
          amount: numericAmount,
          type: "expense",
          category,
          date,
          createdAt: serverTimestamp(),
        },
      );

      Alert.alert(
        "Expense saved!",
        "Your receipt expense was added successfully.",
        [
          {
            text: "Done",
            onPress: () => router.back(),
          },
        ],
      );
    } catch (error: any) {
      Alert.alert(
        "Save failed",
        error?.message || "Could not save this expense.",
      );
    } finally {
      setLoading(false);
    }
  };

  const removeImage = () => {
    setImageUri(null);
    setScanned(false);
    setReceiptText("");
    setAmount("");
    setCategory("Other");
    setImageSizeLabel("");
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView
        style={[
          styles.safeArea,
          { backgroundColor: colors.background },
        ]}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text
              style={{
                color: colors.green,
                fontSize: 16,
              }}
            >
              ← Back
            </Text>
          </Pressable>

          <Text
            style={[
              styles.subtitle,
              { color: colors.green },
            ]}
          >
            SMART EXPENSE TRACKING
          </Text>

          <Text
            style={[
              styles.title,
              { color: colors.text },
            ]}
          >
            Receipt Scanner
          </Text>

          <Text
            style={[
              styles.description,
              { color: colors.muted },
            ]}
          >
            Scan your receipt and let PocketMap help you record your expense.
          </Text>

          <View
            style={[
              styles.previewCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            {loading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator
                  size="large"
                  color={colors.green}
                />

                <Text
                  style={{
                    color: colors.muted,
                    marginTop: 12,
                  }}
                >
                  Preparing and scanning receipt...
                </Text>
              </View>
            ) : imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={styles.previewImage}
                resizeMode="contain"
              />
            ) : (
              <>
                <Text style={styles.receiptIcon}>🧾</Text>

                <Text
                  style={[
                    styles.previewTitle,
                    { color: colors.text },
                  ]}
                >
                  No receipt selected
                </Text>

                <Text
                  style={[
                    styles.previewDescription,
                    { color: colors.muted },
                  ]}
                >
                  Take a photo or choose a receipt from your gallery.
                </Text>
              </>
            )}
          </View>

          {!imageUri ? (
            <>
              <Pressable
                onPress={takePhoto}
                disabled={loading}
                style={[
                  styles.primaryButton,
                  { backgroundColor: colors.green },
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  📷 Take Receipt Photo
                </Text>
              </Pressable>

              <Pressable
                onPress={chooseFromGallery}
                disabled={loading}
                style={[
                  styles.secondaryButton,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.secondaryButtonText,
                    { color: colors.text },
                  ]}
                >
                  🖼️ Choose from Gallery
                </Text>
              </Pressable>
            </>
          ) : !scanned ? (
            <>
              <Pressable
                onPress={scanReceipt}
                disabled={loading}
                style={[
                  styles.primaryButton,
                  { backgroundColor: colors.green },
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  Scan Receipt →
                </Text>
              </Pressable>

              <Pressable
                onPress={removeImage}
                disabled={loading}
              >
                <Text
                  style={[
                    styles.removeText,
                    { color: colors.muted },
                  ]}
                >
                  Remove image and try again
                </Text>
              </Pressable>
            </>
          ) : (
            <View
              style={[
                styles.resultCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.resultTitle,
                  { color: colors.green },
                ]}
              >
                ✓ Receipt scanned
              </Text>

              {imageSizeLabel ? (
                <Text
                  style={[
                    styles.sizeLabel,
                    { color: colors.muted },
                  ]}
                >
                  Compressed image: {imageSizeLabel}
                </Text>
              ) : null}

              <Text
                style={[
                  styles.fieldLabel,
                  { color: colors.text },
                ]}
              >
                Total amount
              </Text>

              <TextInput
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
                placeholder="Enter total amount"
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

              <Text
                style={[
                  styles.fieldLabel,
                  { color: colors.text },
                ]}
              >
                Expense category
              </Text>

              <View style={styles.categoryContainer}>
                {CATEGORIES.filter(
                  (item) => item !== "Salary",
                ).map((item) => {
                  const selected = category === item;

                  return (
                    <Pressable
                      key={item}
                      onPress={() => setCategory(item)}
                      style={[
                        styles.categoryButton,
                        {
                          backgroundColor: selected
                            ? colors.green
                            : colors.input,
                          borderColor: selected
                            ? colors.green
                            : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: selected
                            ? "#FFFFFF"
                            : colors.text,
                          fontSize: 12,
                          fontWeight: "700",
                        }}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                onPress={saveExpense}
                disabled={loading}
                style={[
                  styles.primaryButton,
                  styles.saveButton,
                  { backgroundColor: colors.green },
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  Confirm & Save Expense
                </Text>
              </Pressable>

              <Pressable
                onPress={removeImage}
                disabled={loading}
              >
                <Text
                  style={[
                    styles.removeText,
                    { color: colors.muted },
                  ]}
                >
                  Scan another receipt
                </Text>
              </Pressable>

              <Text
                style={[
                  styles.ocrNote,
                  { color: colors.muted },
                ]}
              >
                Please check the amount and category before saving.
              </Text>

              {receiptText ? (
                <View style={styles.debugBox}>
                  <Text
                    style={[
                      styles.fieldLabel,
                      { color: colors.muted },
                    ]}
                  >
                    OCR Recognized Text
                  </Text>

                  <Text
                    selectable
                    style={[
                      styles.debugText,
                      { color: colors.muted },
                    ]}
                  >
                    {receiptText}
                  </Text>
                </View>
              ) : null}
            </View>
          )}

          <Text
            style={[
              styles.footerText,
              { color: colors.muted },
            ]}
          >
            PocketMap identifies the total amount and suggests an expense
            category. Always review before saving.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    padding: 22,
    paddingBottom: 50,
  },

  backButton: {
    marginBottom: 28,
  },

  subtitle: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    marginTop: 8,
  },

  description: {
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 25,
  },

  previewCard: {
    minHeight: 300,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    marginBottom: 22,
    overflow: "hidden",
  },

  loadingBox: {
    alignItems: "center",
    justifyContent: "center",
  },

  receiptIcon: {
    fontSize: 60,
    marginBottom: 15,
  },

  previewTitle: {
    fontSize: 17,
    fontWeight: "700",
  },

  previewDescription: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },

  previewImage: {
    width: "100%",
    height: 360,
  },

  primaryButton: {
    minHeight: 55,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  secondaryButton: {
    minHeight: 55,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  secondaryButtonText: {
    fontSize: 15,
    fontWeight: "700",
  },

  removeText: {
    textAlign: "center",
    marginTop: 18,
    fontSize: 13,
    fontWeight: "600",
  },

  resultCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 17,
    marginTop: 4,
  },

  resultTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 8,
  },

  sizeLabel: {
    fontSize: 12,
    marginBottom: 18,
  },

  fieldLabel: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 9,
  },

  input: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    marginBottom: 20,
  },

  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 22,
  },

  categoryButton: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 20,
  },

  saveButton: {
    marginTop: 5,
  },

  ocrNote: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 15,
  },

  debugBox: {
    borderTopWidth: 1,
    borderTopColor: "#68778255",
    marginTop: 18,
    paddingTop: 14,
  },

  debugText: {
    fontSize: 11,
    lineHeight: 17,
  },

  footerText: {
    textAlign: "center",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 25,
  },
});
