import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QuoteProvider } from "../src/lib/quote-store";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QuoteProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="containers/[slug]" options={{ headerShown: true, title: "Unit details" }} />
          <Stack.Screen name="quote-submit" options={{ headerShown: true, title: "Submit quote" }} />
        </Stack>
      </QuoteProvider>
    </SafeAreaProvider>
  );
}
