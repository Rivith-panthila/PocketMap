import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as RouterThemeProvider,
} from "expo-router";
import * as SplashScreen from "expo-splash-screen";

import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider, useAppTheme } from "@/context/ThemeContext";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import AppTabs from "@/components/app-tabs";

SplashScreen.preventAutoHideAsync();

function AppContent() {
  const { isDark } = useAppTheme();

  return (
    <AuthProvider>
      <RouterThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <AppTabs />
      </RouterThemeProvider>
    </AuthProvider>
  );
}

export default function TabLayout() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
