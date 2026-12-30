import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "../../src/lib/api";
import { formatINR } from "../../src/lib/pricing";
import { useQuote } from "../../src/lib/quote-store";
import { colors } from "../../src/lib/theme";
import type { Category, Condition, ContainerUnit } from "../../src/types/container";
import { fallbackContainers } from "../../src/data/containers";

const CACHE_KEY = "nestbox-mobile-catalog";

export default function CatalogScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addItem } = useQuote();
  const [units, setUnits] = useState<ContainerUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [offline, setOffline] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [condition, setCondition] = useState<Condition | "all">("all");

  async function load(refresh = false) {
    if (units.length === 0) setUnits(fallbackContainers);
    if (refresh) setRefreshing(true); else setLoading(true);
    try {
      const response = await api.getContainers();
      setUnits(response);
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(response));
      setOffline(false);
    } catch {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) setUnits(JSON.parse(cached));
      setOffline(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    AsyncStorage.getItem(CACHE_KEY).then((cached) => { if (cached) setUnits(JSON.parse(cached)); });
    load();
    const unsubscribe = NetInfo.addEventListener((state) => setOffline(state.isConnected === false));
    return unsubscribe;
  }, []);

  const visible = useMemo(() => units.filter((unit) => {
    const query = search.trim().toLowerCase();
    return (category === "all" || unit.category === category) &&
      (condition === "all" || unit.condition === condition) &&
      (!query || `${unit.name} ${unit.sku} ${unit.depot}`.toLowerCase().includes(query));
  }).sort((a, b) => a.price - b.price), [units, search, category, condition]);

  const categories: Array<Category | "all"> = ["all", "shipping", "modular-home", "storage", "food-packaging"];
  const conditions: Array<Condition | "all"> = ["all", "new", "used"];

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      {offline && <View style={styles.offline}><Text style={styles.offlineText}>Offline - showing saved inventory</Text></View>}
      <View style={styles.header}><Text style={styles.eyebrow}>NESTBOX CONTAINERS</Text><Text style={styles.title}>Container catalog</Text></View>
      <TextInput value={search} onChangeText={setSearch} placeholder="Search SKU, name or yard" style={styles.search} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
        {categories.map((item) => (
          <TouchableOpacity key={item} style={[styles.pill, category === item && styles.pillActive]} onPress={() => setCategory(item)}>
            <Text style={[styles.pillText, category === item && styles.pillTextActive]}>{item === "all" ? "All units" : item.replace("-", " ")}</Text>
          </TouchableOpacity>
        ))}
        {conditions.map((item) => (
          <TouchableOpacity key={item} style={[styles.pill, condition === item && styles.pillActive]} onPress={() => setCondition(item)}>
            <Text style={[styles.pillText, condition === item && styles.pillTextActive]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {loading && !refreshing ? (
        <View style={styles.skeletonWrap}>{[1, 2, 3].map((item) => (
          <View key={item} style={styles.skeleton}><View style={styles.skeletonImage}/><View style={styles.skeletonLine}/><View style={[styles.skeletonLine, { width: "55%" }]}/></View>
        ))}</View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.amberDark}/>}
          ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTitle}>No matching units</Text><Text style={styles.muted}>Clear filters or try another search.</Text></View>}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={() => router.push(`/containers/${item.slug}`)}>
              <View style={styles.cardTop}><Text style={styles.sku}>{item.sku}</Text><Text style={styles.condition}>{item.condition}</Text></View>
              <Text style={styles.unitName}>{item.name}</Text>
              <Text style={styles.muted}>{item.dimensions.externalLength}m × {item.dimensions.externalWidth}m × {item.dimensions.externalHeight}m</Text>
              <View style={styles.cardFooter}>
                <View><Text style={styles.depot}>Yard: {item.depot}</Text><Text style={styles.price}>{formatINR(item.price)}</Text></View>
                <TouchableOpacity style={styles.addButton} onPress={() => addItem(item.id)}><Text style={styles.addText}>Add to quote</Text></TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  offline: { backgroundColor: colors.slate950, paddingVertical: 8, alignItems: "center" },
  offlineText: { color: colors.white, fontSize: 12, fontWeight: "700" },
  header: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 10 },
  eyebrow: { color: colors.amberDark, fontSize: 11, letterSpacing: 1.6, fontWeight: "900" },
  title: { fontSize: 30, fontWeight: "900", color: colors.slate950, marginTop: 4 },
  search: { marginHorizontal: 20, height: 46, borderWidth: 1, borderColor: colors.line, borderRadius: 10, backgroundColor: colors.white, paddingHorizontal: 14 },
  pills: { gap: 8, paddingHorizontal: 20, paddingVertical: 12 },
  pill: { height: 38, borderRadius: 8, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, paddingHorizontal: 12, justifyContent: "center" },
  pillActive: { backgroundColor: colors.slate950, borderColor: colors.slate950 },
  pillText: { color: colors.slate700, fontSize: 12, fontWeight: "700", textTransform: "capitalize" },
  pillTextActive: { color: colors.white },
  list: { paddingHorizontal: 20, paddingBottom: 30, gap: 12 },
  card: { backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 16 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sku: { backgroundColor: colors.slate950, color: colors.white, fontSize: 10, fontWeight: "900", paddingHorizontal: 8, paddingVertical: 5, borderRadius: 5 },
  condition: { color: colors.amberDark, fontSize: 11, textTransform: "uppercase", fontWeight: "800" },
  unitName: { fontSize: 18, fontWeight: "900", color: colors.slate950, marginTop: 12 },
  muted: { color: colors.muted, marginTop: 5 },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", borderTopWidth: 1, borderTopColor: colors.line, marginTop: 14, paddingTop: 12 },
  depot: { fontSize: 11, color: colors.muted },
  price: { fontSize: 17, fontWeight: "900", color: colors.slate950, marginTop: 3 },
  addButton: { backgroundColor: colors.amber, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
  addText: { color: colors.slate950, fontWeight: "900", fontSize: 12 },
  empty: { alignItems: "center", padding: 40 },
  emptyTitle: { fontSize: 18, fontWeight: "900" },
  skeletonWrap: { paddingHorizontal: 20, gap: 12 },
  skeleton: { height: 170, borderRadius: 14, backgroundColor: colors.white, padding: 16 },
  skeletonImage: { height: 75, borderRadius: 8, backgroundColor: colors.line },
  skeletonLine: { height: 12, width: "75%", backgroundColor: colors.line, borderRadius: 6, marginTop: 12 },
});
