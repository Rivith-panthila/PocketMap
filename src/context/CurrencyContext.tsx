import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/context/AuthContext";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Currency = {
  code: string;
  name: string;
  symbol: string;
};

export const currencyOptions: Currency[] = [
  { code: "LKR", name: "Sri Lankan Rupee", symbol: "Rs." },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "INR", name: "Indian Rupee", symbol: "₹" },
];

const defaultCurrency = currencyOptions[0];

type CurrencyContextType = {
  selectedCurrency: Currency;
  currencyLoading: boolean;
  setCurrency: (currency: Currency) => Promise<void>;
  formatCurrency: (amount: number) => string;
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(
  undefined,
);

export function CurrencyProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();

  const [selectedCurrency, setSelectedCurrency] =
    useState<Currency>(defaultCurrency);
  const [currencyLoading, setCurrencyLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadCurrency = async () => {
      if (!user) {
        setSelectedCurrency(defaultCurrency);
        setCurrencyLoading(false);
        return;
      }

      setCurrencyLoading(true);

      try {
        const saved = await AsyncStorage.getItem(
          `pocketmap_currency_${user.uid}`,
        );

        const found = currencyOptions.find(
          (currency) => currency.code === saved,
        );

        if (active) {
          setSelectedCurrency(found ?? defaultCurrency);
        }
      } catch (error) {
        console.error("Currency loading error:", error);
        if (active) setSelectedCurrency(defaultCurrency);
      } finally {
        if (active) setCurrencyLoading(false);
      }
    };

    loadCurrency();

    return () => {
      active = false;
    };
  }, [user]);

  const setCurrency = useCallback(
    async (currency: Currency) => {
      if (!user) return;

      await AsyncStorage.setItem(
        `pocketmap_currency_${user.uid}`,
        currency.code,
      );

      setSelectedCurrency(currency);
    },
    [user],
  );

  const formatCurrency = useCallback(
    (amount: number) =>
      `${selectedCurrency.symbol} ${amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    [selectedCurrency],
  );

  return (
    <CurrencyContext.Provider
      value={{
        selectedCurrency,
        currencyLoading,
        setCurrency,
        formatCurrency,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);

  if (!context) {
    throw new Error("useCurrency must be used inside CurrencyProvider");
  }

  return context;
}