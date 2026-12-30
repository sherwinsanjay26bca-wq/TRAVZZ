import * as Linking from "expo-linking";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../src/lib/theme";

const depots = [
  { name: "Coimbatore Depot", region: "South yard", hours: "Mon-Sat, 08:30-18:00", bay: "Side-loader bay · 1.2 m apron", access: "Mobile crane · 18 m trailer · 20 tonne class", phone: "+919876543210", coords: "11.0168,76.9558" },
  { name: "Chennai Depot", region: "East yard", hours: "Mon-Sat, 08:00-18:30", bay: "Ramped bay · 40 ft reverse clearance", access: "Port crane · flatbed · low-bed trailer access", phone: "+919876543211", coords: "13.0827,80.2707" },
];

export default function DepotsScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={[styles.page, { paddingTop: insets.top }]} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>YARD & LOGISTICS</Text><Text style={styles.title}>Regional depots</Text>
      {depots.map((depot) => (
        <View key={depot.name} style={styles.card}>
          <Text style={styles.region}>{depot.region}</Text><Text style={styles.depotName}>{depot.name}</Text>
          <View style={styles.row}><Text style={styles.label}>Hours</Text><Text style={styles.value}>{depot.hours}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Loading bay</Text><Text style={styles.value}>{depot.bay}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Access</Text><Text style={styles.value}>{depot.access}</Text></View>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.secondary} onPress={() => Linking.openURL(`tel:${depot.phone}`)}><Text style={styles.actionText}>Call yard</Text></TouchableOpacity>
            <TouchableOpacity style={styles.primary} onPress={() => Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(depot.coords)}`)}><Text style={styles.primaryText}>Open in maps</Text></TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 18, gap: 12, paddingBottom: 40 },
  eyebrow: { color: colors.amberDark, fontSize: 11, fontWeight: "900", letterSpacing: 1.4 },
  title: { color: colors.slate950, fontSize: 30, fontWeight: "900", marginBottom: 8 },
  card: { backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 16 },
  region: { color: colors.amberDark, fontSize: 10, fontWeight: "900", textTransform: "uppercase" },
  depotName: { color: colors.slate950, fontSize: 20, fontWeight: "900", marginTop: 4, marginBottom: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: colors.line, paddingVertical: 10, gap: 12 },
  label: { color: colors.muted, fontSize: 12, width: 90 },
  value: { color: colors.slate950, fontWeight: "700", fontSize: 12, flex: 1, textAlign: "right" },
  actions: { flexDirection: "row", gap: 8, marginTop: 8 },
  secondary: { flex: 1, height: 44, borderRadius: 8, borderWidth: 1, borderColor: colors.slate950, alignItems: "center", justifyContent: "center" },
  actionText: { color: colors.slate950, fontWeight: "900" },
  primary: { flex: 1, height: 44, borderRadius: 8, backgroundColor: colors.amber, alignItems: "center", justifyContent: "center" },
  primaryText: { color: colors.slate950, fontWeight: "900" },
});
