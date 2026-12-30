import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "../../src/lib/api";
import { formatINR, modifications } from "../../src/lib/pricing";
import { useQuote } from "../../src/lib/quote-store";
import { colors } from "../../src/lib/theme";
import type { ContainerUnit } from "../../src/types/container";
import { fallbackContainers } from "../../src/data/containers";

export default function ConfiguratorScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addItem } = useQuote();
  const [units, setUnits] = useState<ContainerUnit[]>([]);
  const [baseId, setBaseId] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    setUnits(fallbackContainers);
    setBaseId(fallbackContainers[0].id);
    api.getContainers().then((items) => { setUnits(items); setBaseId(items[0]?.id ?? ""); }).catch(async () => {
      const cached = await AsyncStorage.getItem("nestbox-mobile-catalog");
      if (cached) { const items = JSON.parse(cached) as ContainerUnit[]; setUnits(items); setBaseId(items[0]?.id ?? ""); }
    });
  }, []);

  const base = units.find((item) => item.id === baseId);
  const fitOutCost = modifications.filter((item) => selected.includes(item.id)).reduce((sum, item) => sum + item.price, 0);
  const weight = modifications.filter((item) => selected.includes(item.id)).reduce((sum, item) => sum + item.weightKg, 0);

  return (
    <ScrollView style={[styles.page, { paddingTop: insets.top }]} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>BUILD YOUR FIT-OUT</Text><Text style={styles.title}>Configurator</Text>
      <View style={styles.card}><Text style={styles.section}>1. Base unit</Text>{units.map((item) => (
        <TouchableOpacity key={item.id} style={[styles.option, baseId === item.id && styles.optionActive]} onPress={() => setBaseId(item.id)}>
          <View><Text style={styles.optionName}>{item.name}</Text><Text style={styles.muted}>{item.sku}</Text></View><Text style={styles.optionPrice}>{formatINR(item.price)}</Text>
        </TouchableOpacity>
      ))}</View>
      <View style={styles.card}><Text style={styles.section}>2. Fit-outs</Text>{modifications.map((item) => {
        const active = selected.includes(item.id);
        return <TouchableOpacity key={item.id} style={[styles.option, active && styles.optionActive]} onPress={() => setSelected((current) => active ? current.filter((id) => id !== item.id) : [...current, item.id])}>
          <View><Text style={styles.optionName}>{item.name}</Text><Text style={styles.muted}>+ {formatINR(item.price)} · {item.weightKg} kg</Text></View><Text>{active ? "✓" : "+"}</Text>
        </TouchableOpacity>;
      })}</View>
      {base && <View style={styles.summary}><Text style={styles.section}>Live preview</Text><Text style={styles.summaryTitle}>{base.name}</Text><View style={styles.summaryRow}><Text style={styles.muted}>Base</Text><Text style={styles.summaryValue}>{formatINR(base.price)}</Text></View><View style={styles.summaryRow}><Text style={styles.muted}>Fit-outs</Text><Text style={styles.summaryValue}>{formatINR(fitOutCost)}</Text></View><View style={styles.summaryRow}><Text style={styles.muted}>Estimated weight</Text><Text style={styles.summaryValue}>{(base.dimensions.tareWeight + weight).toLocaleString()} kg</Text></View><TouchableOpacity style={styles.primary} onPress={() => { addItem(base.id, selected); router.push("/(tabs)/quotes"); }}><Text style={styles.primaryText}>Save to quote</Text></TouchableOpacity></View>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 18, gap: 12, paddingBottom: 40 },
  eyebrow: { color: colors.amberDark, fontSize: 11, fontWeight: "900", letterSpacing: 1.4 },
  title: { color: colors.slate950, fontSize: 30, fontWeight: "900", marginBottom: 6 },
  card: { backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 14 },
  section: { fontSize: 17, fontWeight: "900", color: colors.slate950, marginBottom: 8 },
  option: { minHeight: 58, borderWidth: 1, borderColor: colors.line, borderRadius: 9, paddingHorizontal: 11, marginTop: 7, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  optionActive: { borderColor: colors.amber, backgroundColor: "#FFF9ED" },
  optionName: { color: colors.slate950, fontWeight: "800", maxWidth: 220 },
  optionPrice: { color: colors.slate950, fontWeight: "900", fontSize: 12 },
  muted: { color: colors.muted, fontSize: 11, marginTop: 3 },
  summary: { backgroundColor: colors.slate950, borderRadius: 14, padding: 16 },
  summaryTitle: { color: colors.white, fontSize: 20, fontWeight: "900", marginBottom: 12 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: colors.slate700, paddingVertical: 10 },
  summaryValue: { color: colors.white, fontWeight: "900" },
  primary: { height: 50, borderRadius: 9, backgroundColor: colors.amber, alignItems: "center", justifyContent: "center", marginTop: 8 },
  primaryText: { color: colors.slate950, fontWeight: "900" },
});
