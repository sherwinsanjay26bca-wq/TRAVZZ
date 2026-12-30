import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { RefreshControl, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "../../src/lib/api";
import { useQuote } from "../../src/lib/quote-store";
import { colors } from "../../src/lib/theme";

const PENDING_KEY = "nestbox-mobile-pending-quote";
const LAST_KEY = "nestbox-mobile-last-summary";

export default function QuotesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items } = useQuote();
  const [quotes, setQuotes] = useState<Array<{ id: string; status: string; [key: string]: unknown }>>([]);
  const [offline, setOffline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSummary, setLastSummary] = useState("");

  async function load(refresh = false) {
    if (refresh) setRefreshing(true);
    try {
      setQuotes(await api.getQuotes());
      setOffline(false);
      await AsyncStorage.setItem("nestbox-mobile-quotes", JSON.stringify(await api.getQuotes()));
    } catch {
      setOffline(true);
      const cached = await AsyncStorage.getItem("nestbox-mobile-quotes");
      if (cached) setQuotes(JSON.parse(cached));
    } finally { setRefreshing(false); }
  }

  useEffect(() => {
    load();
    AsyncStorage.getItem(LAST_KEY).then((saved) => { if (saved) setLastSummary(saved); });
    const unsubscribe = NetInfo.addEventListener(async (state) => {
      setOffline(state.isConnected === false);
      if (state.isConnected) {
        const pending = await AsyncStorage.getItem(PENDING_KEY);
        if (pending) {
          try {
            await api.submitQuote(JSON.parse(pending));
            await AsyncStorage.removeItem(PENDING_KEY);
            load();
          } catch {}
        }
      }
    });
    return unsubscribe;
  }, []);

  const shareSummary = () => {
    if (lastSummary) Share.share({ title: "NestBox quote summary", message: lastSummary });
  };

  const statuses = ["new", "reviewing", "quoted", "accepted"];

  return (
    <ScrollView style={[styles.page, { paddingTop: insets.top }]} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.amberDark}/>} contentContainerStyle={styles.content}>
      {offline && <View style={styles.offline}><Text style={styles.offlineText}>Offline - saved quotes and drafts remain available</Text></View>}
      <Text style={styles.eyebrow}>QUOTE WORKSPACE</Text><Text style={styles.title}>Quotes</Text>
      <View style={styles.draft}><View><Text style={styles.draftTitle}>Current draft</Text><Text style={styles.muted}>{items.length} queued unit{items.length === 1 ? "" : "s"}</Text></View><TouchableOpacity style={styles.primary} onPress={() => router.push("/quote-submit")}><Text style={styles.primaryText}>Review & submit</Text></TouchableOpacity></View>
      {lastSummary && <TouchableOpacity style={styles.summaryButton} onPress={shareSummary}><Text style={styles.summaryText}>Share last reference summary</Text></TouchableOpacity>}
      {quotes.length === 0 ? <View style={styles.empty}><Text style={styles.emptyTitle}>No submitted quotes</Text><Text style={styles.muted}>Submitted references will appear here.</Text></View> : quotes.map((quote) => {
        const current = statuses.indexOf(String(quote.status));
        return <View key={quote.id} style={styles.card}><Text style={styles.reference}>{quote.id}</Text><View style={styles.statusRow}>{statuses.map((status, index) => <View key={status} style={styles.statusStep}><View style={[styles.dot, index <= current && styles.dotActive]}/><Text style={styles.statusLabel}>{status}</Text></View>)}</View></View>;
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 18, gap: 12, paddingBottom: 40 },
  offline: { backgroundColor: colors.slate950, borderRadius: 8, padding: 10, alignItems: "center" },
  offlineText: { color: colors.white, fontSize: 12, fontWeight: "700" },
  eyebrow: { color: colors.amberDark, fontSize: 11, fontWeight: "900", letterSpacing: 1.4 },
  title: { color: colors.slate950, fontSize: 30, fontWeight: "900", marginBottom: 4 },
  draft: { backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  draftTitle: { color: colors.slate950, fontSize: 17, fontWeight: "900" },
  muted: { color: colors.muted, marginTop: 3 },
  primary: { backgroundColor: colors.amber, borderRadius: 8, paddingHorizontal: 12, height: 44, justifyContent: "center" },
  primaryText: { color: colors.slate950, fontWeight: "900", fontSize: 12 },
  summaryButton: { height: 46, borderWidth: 1, borderColor: colors.slate950, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  summaryText: { color: colors.slate950, fontWeight: "900" },
  empty: { alignItems: "center", padding: 36, backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.line },
  emptyTitle: { color: colors.slate950, fontWeight: "900" },
  card: { backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 16 },
  reference: { color: colors.slate950, fontWeight: "900" },
  statusRow: { flexDirection: "row", marginTop: 14 },
  statusStep: { flex: 1, alignItems: "center" },
  dot: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.line },
  dotActive: { backgroundColor: colors.amber },
  statusLabel: { color: colors.muted, fontSize: 9, textTransform: "capitalize", marginTop: 5 },
});
