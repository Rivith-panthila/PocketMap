import { usePathname, useRouter } from "expo-router";
import {
  TabList,
  Tabs,
  TabSlot,
  TabTrigger,
  TabTriggerSlotProps,
} from "expo-router/ui";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppTheme } from "@/context/ThemeContext";

const pages = ["/(tabs)", "/transactions", "/budget", "/reports", "/profile"];

type NavButtonProps = TabTriggerSlotProps & {
  label: string;
  icon: any;
  isFocused?: boolean;
};

function NavButton({ label, icon, isFocused, ...props }: NavButtonProps) {
  const { isDark } = useAppTheme();

  const activeColor = isDark ? "#27C989" : "#16A36A";
  const inactiveColor = isDark ? "#A8B6C5" : "#77858C";

  const buttonProps = { ...props } as any;
  delete buttonProps.ref;

  return (
    <Pressable
      {...buttonProps}
      style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
    >
      <View
        style={[
          styles.iconContainer,
          isFocused && {
            backgroundColor: isDark ? "#244638" : "#E3F5EB",
          },
        ]}
      >
        <SymbolView
          name={icon}
          size={21}
          tintColor={isFocused ? activeColor : inactiveColor}
        />
      </View>

      <Text
        style={[
          styles.navLabel,
          {
            color: isFocused ? activeColor : inactiveColor,
            fontWeight: isFocused ? "700" : "500",
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function AppTabs() {
  const { isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();

  const currentIndex = Math.max(
    0,
    pages.findIndex((page, index) =>
      index === 0
        ? pathname === "/" || pathname === "/(tabs)"
        : pathname === page,
    ),
  );

  const swipeGesture = Gesture.Pan()
    .enabled(Platform.OS === "android")
    .activeOffsetX([-25, 25])
    .failOffsetY([-15, 15])
    .runOnJS(true)
    .onEnd((event) => {
      if (
        Math.abs(event.translationX) < 70 &&
        Math.abs(event.velocityX) < 500
      ) {
        return;
      }

      if (event.translationX < 0 && currentIndex < pages.length - 1) {
        router.navigate(pages[currentIndex + 1] as any);
      } else if (event.translationX > 0 && currentIndex > 0) {
        router.navigate(pages[currentIndex - 1] as any);
      }
    });

  const background = isDark ? "#172638" : "#FFFFFF";
  const border = isDark ? "#304357" : "#E7EEE9";

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Tabs style={styles.container}>
        <GestureDetector gesture={swipeGesture}>
          <View style={styles.content}>
            <TabSlot />
          </View>
        </GestureDetector>

        <TabList
          style={[
            styles.tabBar,
            {
              bottom: Math.max(insets.bottom, 12) + 8,
              backgroundColor: background,
              borderColor: border,
            },
          ]}
        >
          <TabTrigger name="home" href="/(tabs)" asChild>
            <NavButton
              label="Home"
              icon={{
                ios: "house.fill",
                android: "home",
                web: "house",
              }}
            />
          </TabTrigger>

          <TabTrigger name="transactions" href="/transactions" asChild>
            <NavButton
              label="Transactions"
              icon={{
                ios: "arrow.left.arrow.right",
                android: "swap_horiz",
                web: "arrow-left-right",
              }}
            />
          </TabTrigger>

          <TabTrigger name="budget" href="/budget" asChild>
            <NavButton
              label="Budget"
              icon={{
                ios: "chart.pie.fill",
                android: "pie_chart",
                web: "chart-pie",
              }}
            />
          </TabTrigger>

          <TabTrigger name="reports" href="/reports" asChild>
            <NavButton
              label="Reports"
              icon={{
                ios: "chart.bar.fill",
                android: "bar_chart",
                web: "chart-column",
              }}
            />
          </TabTrigger>

          <TabTrigger name="profile" href="/profile" asChild>
            <NavButton
              label="Profile"
              icon={{
                ios: "person.crop.circle.fill",
                android: "account_circle",
                web: "circle-user-round",
              }}
            />
          </TabTrigger>
        </TabList>
      </Tabs>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    position: "absolute",
    left: 14,
    right: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 9,
    paddingHorizontal: 5,
    borderRadius: 28,
    borderWidth: 1,
    elevation: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  navButton: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 3,
    gap: 4,
  },
  iconContainer: {
    width: 42,
    height: 30,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  navLabel: {
    fontSize: 10,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.65,
  },
});
