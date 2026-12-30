import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { api } from "../src/lib/api";
import { formatINR, modifications } from "../src/lib/pricing";
import { useQuote } from "../src/lib/quote-store";
import { colors } from "../src/lib/theme";

const PENDING_KEY = "nestbox-mobile-pending-quote";
const LAST_KEY = "nestbox-mobile-last-summary";

export default function QuoteSubmitScreen() {
  const router = useRouter();
  const { items, clear } = useQuote();
  const [form, setForm] = useState({ customerName:"", company:"", phone:"", email:"", deliveryCity:"", deliveryPin:"", preferredDeliveryWindow:"Next 2 weeks", notes:"", originDepot:"Coimbatore" as "Coimbatore"|"Chennai" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const setField = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    if (!form.customerName || !form.company || !/^[6-9]\d{9}$/.test(form.phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) || !/^\d{6}$/.test(form.deliveryPin) || !items.length) {
      setError("Complete all required fields with a valid 10-digit phone, email and 6-digit PIN.");
      return;
    }
    setError("");
    setSubmitting(true);
    const payload = { ...form, items };
    const state = await NetInfo.fetch();
    if (!state.isConnected) {
      await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(payload));
      setSubmitting(false);
      Alert.alert("Saved offline", "Your quote will submit automatically when a connection is available.");
      return;
    }
    try {
      const result = await api.submitQuote(payload);
      const summary = `NestBox quote reference: ${result.quoteId}\nCustomer: ${form.customerName}\nCompany: ${form.company}\nDelivery: ${form.deliveryCity}\nEstimated total: ${formatINR(result.totals.grandTotal)}\nStatus: ${result.status}`;
      await AsyncStorage.setItem(LAST_KEY, summary);
      clear();
      Alert.alert("Quote submitted", `Reference ${result.quoteId}`, [
        { text:"Share summary", onPress:()=>Share.share({ title:"NestBox quote summary", message:summary }) },
        { text:"View quotes", onPress:()=>router.replace("/(tabs)/quotes") },
      ]);
    } catch (issue) {
      await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(payload));
      setError(issue instanceof Error ? issue.message : "Submission failed. Quote saved for retry.");
    } finally { setSubmitting(false); }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>REQUEST A QUOTE</Text><Text style={styles.title}>Delivery & contact</Text>
      <View style={styles.card}>
        {([
          ["Customer name","customerName"],["Company","company"],["Phone","phone"],["Email","email"],["Delivery city","deliveryCity"],["Delivery PIN","deliveryPin"],
        ] as const).map(([label,key]) => (
          <View key={key} style={styles.field}><Text style={styles.label}>{label}</Text><TextInput value={form[key]} onChangeText={(value) => setField(key,value)} keyboardType={key === "phone" || key === "deliveryPin" ? "phone-pad" : key === "email" ? "email-address" : "default"} style={styles.input}/></View>
        ))}
        <Text style={styles.label}>Preferred delivery window</Text><View style={styles.depotPills}>{["Next 2 weeks","Within 30 days","1-3 months"].map((item)=><TouchableOpacity key={item} style={[styles.pill,form.preferredDeliveryWindow===item&&styles.pillActive]} onPress={()=>setField("preferredDeliveryWindow",item)}><Text style={[styles.pillText,form.preferredDeliveryWindow===item&&styles.pillTextActive]}>{item}</Text></TouchableOpacity>)}</View>
        <Text style={styles.label}>Dispatch yard</Text><View style={styles.depotPills}>{(["Coimbatore","Chennai"] as const).map((item)=><TouchableOpacity key={item} style={[styles.pill,form.originDepot===item&&styles.pillActive]} onPress={()=>setField("originDepot",item)}><Text style={[styles.pillText,form.originDepot===item&&styles.pillTextActive]}>{item}</Text></TouchableOpacity>)}</View>
        <View style={styles.field}><Text style={styles.label}>Notes</Text><TextInput value={form.notes} onChangeText={(value)=>setField("notes",value)} multiline numberOfLines={4} style={[styles.input,styles.textArea]}/></View>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TouchableOpacity style={[styles.primary,(!items.length||submitting)&&styles.disabled]} disabled={!items.length||submitting} onPress={submit}><Text style={styles.primaryText}>{submitting ? "Submitting..." : `Submit ${items.length} unit${items.length === 1 ? "" : "s"}`}</Text></TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 18, gap: 12, paddingBottom: 40 },
  eyebrow: { color: colors.amberDark, fontSize: 11, fontWeight: "900", letterSpacing: 1.4 },
  title: { color: colors.slate950, fontSize: 30, fontWeight: "900", marginBottom: 4 },
  card: { backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 14 },
  field: { marginBottom: 12 },
  label: { color: colors.muted, fontSize: 12, fontWeight: "800", marginBottom: 6 },
  input: { height: 46, borderWidth: 1, borderColor: colors.line, borderRadius: 8, paddingHorizontal: 12, backgroundColor: colors.white },
  textArea: { height: 90, textAlignVertical: "top", paddingTop: 10 },
  depotPills: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 12 },
  pill: { height: 38, borderWidth: 1, borderColor: colors.line, borderRadius: 8, justifyContent: "center", paddingHorizontal: 10 },
  pillActive: { backgroundColor: colors.slate950, borderColor: colors.slate950 },
  pillText: { color: colors.slate700, fontSize: 12, fontWeight: "700" },
  pillTextActive: { color: colors.white },
  error: { color: colors.danger, backgroundColor: "#FFF1F0", borderRadius: 8, padding: 12 },
  primary: { height: 52, borderRadius: 10, backgroundColor: colors.amber, alignItems: "center", justifyContent: "center" },
  disabled: { opacity: 0.5 },
  primaryText: { color: colors.slate950, fontWeight: "900" },
});
