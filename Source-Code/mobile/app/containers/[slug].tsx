import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { api } from "../../src/lib/api";
import { formatINR, modifications } from "../../src/lib/pricing";
import { useQuote } from "../../src/lib/quote-store";
import { colors } from "../../src/lib/theme";
import type { ContainerUnit } from "../../src/types/container";
import { fallbackContainers } from "../../src/data/containers";

export default function ContainerDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { addItem, updateModifications } = useQuote();
  const [unit, setUnit] = useState<ContainerUnit | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUnit(fallbackContainers.find((item) => item.slug === slug) ?? null);
    api.getContainer(slug).then(setUnit).catch(async () => {
      const cached = await AsyncStorage.getItem("nestbox-mobile-catalog");
      if (cached) setUnit((JSON.parse(cached) as ContainerUnit[]).find((item) => item.slug === slug) ?? null);
    }).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={colors.amberDark}/></View>;
  if (!unit) return <View style={styles.center}><Text style={styles.title}>Unit not found</Text></View>;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.hero}><Text style={styles.sku}>{unit.sku}</Text><Text style={styles.title}>{unit.name}</Text><Text style={styles.description}>{unit.description}</Text><Text style={styles.price}>{formatINR(unit.price)}</Text></View>
      <View style={styles.card}><Text style={styles.sectionTitle}>Dimensions</Text><Text style={styles.rowLabel}>External</Text><Text style={styles.rowValue}>{unit.dimensions.externalLength} × {unit.dimensions.externalWidth} × {unit.dimensions.externalHeight} m</Text><Text style={styles.rowLabel}>Internal</Text><Text style={styles.rowValue}>{unit.dimensions.internalLength} × {unit.dimensions.internalWidth} × {unit.dimensions.internalHeight} m</Text><Text style={styles.rowLabel}>Tare / payload</Text><Text style={styles.rowValue}>{unit.dimensions.tareWeight.toLocaleString()} kg / {unit.dimensions.payload.toLocaleString()} kg</Text></View>
      <View style={styles.card}><Text style={styles.sectionTitle}>Modifications</Text>{modifications.map((item) => {
        const active = selected.includes(item.id);
        return <TouchableOpacity key={item.id} style={[styles.mod, active && styles.modActive]} onPress={() => setSelected((current) => active ? current.filter((id) => id !== item.id) : [...current, item.id])}><View><Text style={styles.modName}>{item.name}</Text><Text style={styles.muted}>+ {formatINR(item.price)}</Text></View><Text style={[styles.check, active && styles.checkActive]}>{active ? "✓" : "+"}</Text></TouchableOpacity>;
      })}</View>
      <TouchableOpacity style={styles.primary} onPress={() => addItem(unit.id, selected)}><Text style={styles.primaryText}>Add configured unit to quote</Text></TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 18, gap: 12, paddingBottom: 40 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.paper },
  hero: { backgroundColor: colors.slate950, borderRadius: 16, padding: 20 },
  sku: { alignSelf: "flex-start", color: colors.slate950, backgroundColor: colors.amber, fontSize: 10, fontWeight: "900", paddingHorizontal: 8, paddingVertical: 5, borderRadius: 5 },
  title: { color: colors.slate950, fontSize: 28, fontWeight: "900", marginTop: 10 },
  description: { color: "#C8CFDA", lineHeight: 21, marginTop: 8 },
  price: { color: colors.white, fontSize: 22, fontWeight: "900", marginTop: 14 },
  card: { backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: "900", color: colors.slate950, marginBottom: 12 },
  rowLabel: { color: colors.muted, fontSize: 11, fontWeight: "800", marginTop: 8 },
  rowValue: { color: colors.slate950, fontWeight: "800", marginTop: 3 },
  mod: { height: 58, borderWidth: 1, borderColor: colors.line, borderRadius: 10, paddingHorizontal: 12, marginTop: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  modActive: { borderColor: colors.amber, backgroundColor: "#FFF9ED" },
  modName: { color: colors.slate950, fontWeight: "800" },
  muted: { color: colors.muted, fontSize: 11, marginTop: 2 },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: colors.line, textAlign: "center", textAlignVertical: "center", color: colors.muted },
  checkActive: { backgroundColor: colors.amber, borderColor: colors.amber, color: colors.slate950 },
  primary: { height: 52, borderRadius: 10, backgroundColor: colors.amber, alignItems: "center", justifyContent: "center", marginTop: 4 },
  primaryText: { color: colors.slate950, fontWeight: "900" },
});
