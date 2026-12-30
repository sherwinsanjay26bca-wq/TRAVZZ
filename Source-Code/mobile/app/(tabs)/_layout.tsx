import { Tabs } from "expo-router";
import { Text } from "react-native";
import { colors } from "../../src/lib/theme";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.amberDark,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: { height: 68, paddingTop: 7, paddingBottom: 8, backgroundColor: colors.white },
    }}>
      <Tabs.Screen name="index" options={{ title: "Catalog", tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>▦</Text> }} />
      <Tabs.Screen name="configure" options={{ title: "Configurator", tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>⚙</Text> }} />
      <Tabs.Screen name="depots" options={{ title: "Depots", tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>⌖</Text> }} />
      <Tabs.Screen name="quotes" options={{ title: "Quotes", tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>≡</Text> }} />
    </Tabs>
  );
}
