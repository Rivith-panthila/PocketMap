import { useAuth } from "@/context/AuthContext";
import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const { login, loading, error, clearError } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      return;
    }

    clearError();

    try {
      await login(email.trim(), password);
      router.replace("/(tabs)/index");
    } catch (err) {
      console.log("Login failed:", err);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logoContainer}>
            <Text style={styles.logo}>💰</Text>
          </View>

          <Text style={styles.brand}>PocketMap</Text>
          <Text style={styles.subtitle}>
            Manage your money, build your future.
          </Text>

          <View style={styles.form}>
            <Text style={styles.heading}>Welcome Back 👋</Text>
            <Text style={styles.description}>
              Login to continue to your account.
            </Text>

            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#89959D"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor="#89959D"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />

              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.showPassword}>
                  {showPassword ? "Hide" : "Show"}
                </Text>
              </Pressable>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              style={[styles.loginButton, loading && styles.disabledButton]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.loginButtonText}>Login</Text>
              )}
            </Pressable>

            <View style={styles.registerRow}>
              <Text style={styles.registerText}>Don't have an account?</Text>

              <Pressable onPress={() => router.push("/(auth)/register")}>
                <Text style={styles.registerLink}> Register</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.footer}>
            POCKETMAP • YOUR MONEY, YOUR CONTROL
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F8FA",
  },
  container: {
    flexGrow: 1,
    padding: 25,
    justifyContent: "center",
  },
  logoContainer: {
    width: 75,
    height: 75,
    borderRadius: 25,
    backgroundColor: "#16A36A",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 12,
  },
  logo: {
    fontSize: 38,
  },
  brand: {
    fontSize: 29,
    fontWeight: "900",
    color: "#17212B",
    textAlign: "center",
  },
  subtitle: {
    color: "#687782",
    textAlign: "center",
    marginTop: 7,
    marginBottom: 35,
    fontSize: 13,
  },
  form: {
    backgroundColor: "white",
    borderRadius: 25,
    padding: 22,
    borderWidth: 1,
    borderColor: "#E1E9E5",
  },
  heading: {
    fontSize: 23,
    fontWeight: "800",
    color: "#17212B",
  },
  description: {
    color: "#687782",
    fontSize: 12,
    marginTop: 7,
    marginBottom: 25,
  },
  label: {
    color: "#17212B",
    fontWeight: "700",
    fontSize: 12,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    height: 52,
    backgroundColor: "#F5F8FA",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E1E9E5",
    paddingHorizontal: 15,
    color: "#17212B",
  },
  passwordContainer: {
    height: 52,
    backgroundColor: "#F5F8FA",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E1E9E5",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },
  passwordInput: {
    flex: 1,
    color: "#17212B",
  },
  showPassword: {
    color: "#16A36A",
    fontWeight: "700",
    fontSize: 12,
  },
  error: {
    color: "#D94E5B",
    fontSize: 12,
    marginTop: 12,
  },
  loginButton: {
    height: 53,
    backgroundColor: "#16A36A",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
  },
  disabledButton: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: "white",
    fontWeight: "800",
    fontSize: 15,
  },
  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 23,
  },
  registerText: {
    color: "#687782",
    fontSize: 12,
  },
  registerLink: {
    color: "#16A36A",
    fontSize: 12,
    fontWeight: "800",
  },
  footer: {
    textAlign: "center",
    color: "#A0AAB0",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 35,
  },
});
