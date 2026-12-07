/** Me: the user’s own choices and numbers (never catalogue counts). */
import { router } from "expo-router";
import { useState } from "react";
import { Linking, Platform, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { TopBar } from "@/components/header";
import { IconGlobe } from "@/components/icons";
import { Panel, Split } from "@/components/ui";
import { API_ORIGIN } from "@/api/client";
import { EMPTY_WIDGET } from "@/lib/widget-data";
import { updateTonightWidget } from "@/widgets/tonight";
import { checkAlertsNow, clearNotifyState, disableNotifications, enableNotifications, notificationsSupported } from "@/lib/notify";
import { openInApp } from "@/lib/open";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { color, font, radius, TAB_BAR_SPACE } from "@/theme";

function Row({ label, value, onPress }: { label: string; value?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 52, borderBottomWidth: 1, borderBottomColor: color.line }}>
      <Text style={{ fontFamily: font.bold, fontSize: 15, color: color.text }}>{label}</Text>
      <Text style={{ fontFamily: font.semibold, fontSize: 13.5, color: color.text3 }}>{value ? `${value}  ›` : "›"}</Text>
    </Pressable>
  );
}

function Toggle({ label, hint, value, onChange }: { label: string; hint: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60, borderBottomWidth: 1, borderBottomColor: color.line }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: font.bold, fontSize: 15, color: color.text }}>{label}</Text>
        <Text style={{ fontFamily: font.medium, fontSize: 12.5, color: color.text3 }}>{hint}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: color.orange, false: color.raised }} thumbColor="#FFFFFF" {...(Platform.OS === "web" ? { activeThumbColor: "#FFFFFF" } : {})} accessibilityLabel={label} />
    </View>
  );
}

export default function Me() {
  const { prefs, set, reset } = usePrefs();
  const e = EDITIONS[prefs.edition];
  const [denied, setDenied] = useState(false);
  const toggleNotify = async (on: boolean) => {
    if (!on) {
      set({ notify: false });
      setDenied(false);
      await disableNotifications().catch(() => undefined);
      return;
    }
    const ok = await enableNotifications().catch(() => false);
    setDenied(!ok);
    set({ notify: ok });
    // Baseline right away: only changes from now on are announced.
    if (ok) void checkAlertsNow();
  };
  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <TopBar title="Me" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: TAB_BAR_SPACE + 20, gap: 18 }}>
        <Pressable onPress={() => router.push("/list")} accessibilityRole="link" style={{ borderRadius: radius.panel, padding: 20, backgroundColor: color.cinema, borderWidth: 1, borderColor: "rgba(255,90,31,0.3)", gap: 6 }}>
          <Split light="My" bold="list" size={28} />
          <Text style={{ fontFamily: font.semibold, fontSize: 14, color: color.text2 }}>
            {prefs.saved.length === 0 ? "Nothing saved yet" : `${prefs.saved.length} saved · ${prefs.alerts ? "alerts on" : "alerts off"}`}
          </Text>
        </Pressable>

        <Panel>
          <Row label="Country & audio" value={`${e.flag} ${e.lensLabel}`} onPress={() => router.push("/settings")} />
          <Row label="My services" value={prefs.services.length ? `${prefs.services.length} chosen` : "None"} onPress={() => router.push("/settings")} />
          <Row label={`${e.lensLabel} hub`} onPress={() => router.push("/dub")} />
          <Row label="New & leaving calendar" onPress={() => router.push({ pathname: "/changes", params: { kind: "new" } })} />
          <Toggle label={`${e.lensLabel} first`} hint="Rows put confirmed dubs first" value={prefs.lens} onChange={(v) => set({ lens: v })} />
          <Toggle label="Alerts" hint="Changes on saved titles, in the Alerts tab" value={prefs.alerts} onChange={(v) => set({ alerts: v })} />
          {notificationsSupported && prefs.alerts ? (
            <Toggle
              label="Notifications"
              hint={denied ? "Notifications are off for Sofo in your phone’s settings" : "This phone checks your saved titles; at most 3 a day"}
              value={prefs.notify && !denied}
              onChange={(v) => void toggleNotify(v)}
            />
          ) : null}
          {denied ? (
            <Pressable onPress={() => void Linking.openSettings()} accessibilityRole="button" style={{ paddingVertical: 12 }}>
              <Text style={{ fontFamily: font.bold, fontSize: 13.5, color: color.accentText }}>Open phone settings ↗</Text>
            </Pressable>
          ) : null}
        </Panel>

        <Panel style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <IconGlobe size={18} color={color.text2} />
            <Text style={{ fontFamily: font.heavy, fontSize: 15, color: color.text }}>How Sofo works</Text>
          </View>
          {[
            ["Legal only", "Every button opens a licensed service. Nothing else."],
            ["Confirmed languages", "We show what the service lists; we never guess a dub."],
            ["Dated facts", "Every answer carries the time we checked it."],
            ["Private", "Your list, services and alerts stay on this phone; notifications are worked out on it too."],
          ].map(([h, b]) => (
            <Text key={h} style={{ fontFamily: font.medium, fontSize: 13.5, lineHeight: 19, color: color.text2 }}>
              <Text style={{ fontFamily: font.heavy, color: color.text }}>{h}. </Text>
              {b}
            </Text>
          ))}
          <Pressable onPress={() => openInApp(`${API_ORIGIN}/tr/gizlilik#app`)} accessibilityRole="link">
            <Text style={{ fontFamily: font.bold, fontSize: 13, color: color.accentText, marginTop: 4 }}>Privacy in the app ↗</Text>
          </Pressable>
        </Panel>

        <Pressable onPress={() => { reset(); updateTonightWidget(EMPTY_WIDGET); void disableNotifications().catch(() => undefined); void clearNotifyState(); router.replace("/onboarding"); }} accessibilityRole="button" style={{ alignSelf: "center", padding: 12 }}>
          <Text style={{ fontFamily: font.bold, fontSize: 13, color: color.text3 }}>Reset app and start again</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
