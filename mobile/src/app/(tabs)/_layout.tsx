import { Redirect } from "expo-router";
import { Tabs } from "expo-router/tabs";
import { View } from "react-native";
import { api } from "@/api/client";
import { GlassTabBar } from "@/components/tab-bar";
import { usePrefs } from "@/lib/prefs";
import { useApi } from "@/lib/use-api";
import { color } from "@/theme";

export default function TabsLayout() {
  const { prefs, ready } = usePrefs();
  // Unread dot: a change on a saved title newer than the last time the inbox was opened.
  const list = useApi(ready && prefs.alerts && prefs.saved.length ? `${prefs.edition}:${prefs.saved.join(",")}` : null, () => api.list(prefs.edition, prefs.saved));
  if (!ready) return <View style={{ flex: 1, backgroundColor: color.page }} />;
  if (!prefs.onboarded) return <Redirect href="/onboarding" />;
  const seen = prefs.alertsSeenAt ? Date.parse(prefs.alertsSeenAt) : 0;
  const unread = prefs.alerts && !!list.data?.events.some((e) => Date.parse(e.at) > seen);
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.page } }} tabBar={(p) => <GlassTabBar {...p} unread={unread} />}>
      <Tabs.Screen name="index" options={{ title: "Tonight" }} />
      <Tabs.Screen name="browse" options={{ title: "Browse" }} />
      <Tabs.Screen name="ask" options={{ title: "Ask" }} />
      <Tabs.Screen name="alerts" options={{ title: "Alerts" }} />
      <Tabs.Screen name="me" options={{ title: "Me" }} />
    </Tabs>
  );
}
