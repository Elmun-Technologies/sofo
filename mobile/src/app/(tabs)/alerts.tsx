/** Alerts inbox: real changes on saved titles (last 30 days). Opening it marks everything read. */
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Image } from "expo-image";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { api, img } from "@/api/client";
import type { AppChange } from "@/api/types";
import { TopBar } from "@/components/header";
import { titleHref } from "@/components/poster";
import { Empty, ErrorState, Loading, Pill, OfflineNote, SampleNote } from "@/components/ui";
import { ago, changeWords } from "@/lib/format";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { useApi } from "@/lib/use-api";
import { color, font, radius, TAB_BAR_SPACE } from "@/theme";

const TONE: Record<string, string> = { added: color.available, audio_added: color.dub, subtitle_added: color.text2, leaving_announced: color.leaving, removed: color.text3 };

export default function Alerts() {
  const { prefs, set } = usePrefs();
  const e = EDITIONS[prefs.edition];
  const list = useApi(prefs.alerts && prefs.saved.length ? `${prefs.edition}:${prefs.saved.join(",")}` : null, () => api.list(prefs.edition, prefs.saved));
  const seenAt = prefs.alertsSeenAt;
  const [now] = useState(() => Date.now());

  // Mark read when leaving the inbox, so unread items stay highlighted while it’s open.
  useFocusEffect(useCallback(() => () => set({ alertsSeenAt: new Date().toISOString() }), [set]));

  const cards = new Map((list.data?.titles ?? []).map((c) => [c.id, c]));
  const seen = seenAt ? Date.parse(seenAt) : 0;
  const groups: { label: string; items: AppChange[] }[] = [];
  for (const ev of list.data?.events ?? []) {
    const days = Math.floor((now - Date.parse(ev.at)) / 86_400_000);
    const label = days < 1 ? "Today" : days < 7 ? "This week" : "Earlier";
    const g = groups.find((x) => x.label === label) ?? (groups.push({ label, items: [] }), groups[groups.length - 1]!);
    g.items.push(ev);
  }

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <TopBar title="Alerts" />
      {!prefs.alerts ? (
        <Empty light="Alerts are" bold="off" body="Turn them on to see when a saved title arrives, gets a dub or is about to leave." action="Turn on" onAction={() => set({ alerts: true })} />
      ) : prefs.saved.length === 0 ? (
        <Empty light="Save a title," bold="we’ll watch it" body={`When it lands on a service, gets ${e.lensLabel.toLowerCase()} or is about to leave, it shows up here.`} action="Find something" onAction={() => router.navigate("/browse")} />
      ) : !list.data && list.loading ? (
        <Loading />
      ) : !list.data ? (
        <ErrorState offline={list.error?.status === 0} onRetry={list.reload} />
      ) : list.data.events.length === 0 ? (
        <Empty light="All" bold="quiet" body="No changes on your saved titles in the last 30 days. We check the services every day." />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + 20, gap: 22 }} refreshControl={<RefreshControl refreshing={list.loading} onRefresh={list.reload} tintColor={color.orange} />}>
          <SampleNote show={list.data.sample} />
          <OfflineNote savedAt={list.savedAt} onRetry={list.reload} />
          {groups.map((g) => (
            <View key={g.label} style={{ gap: 10, paddingHorizontal: 20 }}>
              <Text style={{ fontFamily: font.heavy, fontSize: 11.5, letterSpacing: 1, color: color.text3 }}>{g.label.toUpperCase()}</Text>
              {g.items.map((ev, i) => {
                const c = cards.get(ev.titleId);
                const unread = Date.parse(ev.at) > seen;
                const poster = img(c?.poster);
                return (
                  <Pressable key={`${ev.titleId}-${ev.kind}-${i}`} onPress={() => router.push(titleHref(ev))} accessibilityRole="link" style={{ flexDirection: "row", gap: 14, alignItems: "center", padding: 12, borderRadius: radius.row, backgroundColor: color.panel, borderWidth: 1, borderColor: unread ? "rgba(255,90,31,0.4)" : color.line }}>
                    {poster ? <Image source={{ uri: poster }} style={{ width: 48, height: 72, borderRadius: 10 }} contentFit="cover" alt="" accessibilityLabel="" /> : <View style={{ width: 48, height: 72, borderRadius: 10, backgroundColor: color.surface }} />}
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
                        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: TONE[ev.kind] ?? color.text3 }} />
                        <Text style={{ fontFamily: font.heavy, fontSize: 12, color: color.text2 }}>{changeWords(ev.kind, ev.service, e.lensLabel)}</Text>
                      </View>
                      <Text style={{ fontFamily: font.heavy, fontSize: 15.5, color: color.text }} numberOfLines={1}>
                        {ev.name}
                      </Text>
                      <Text style={{ fontFamily: font.medium, fontSize: 12, color: color.text3 }}>{ago(ev.at)}</Text>
                    </View>
                    {unread ? <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: color.orange }} accessibilityLabel="New" /> : null}
                  </Pressable>
                );
              })}
            </View>
          ))}
          <View style={{ paddingHorizontal: 20 }}>
            <Text style={{ fontFamily: font.medium, fontSize: 12.5, lineHeight: 18, color: color.text3, marginBottom: 12 }}>
              Alerts update when you open the app. Push notifications come in a later version.
            </Text>
            <Pill kind="graphite" label="My list" onPress={() => router.push("/list")} compact />
          </View>
        </ScrollView>
      )}
    </View>
  );
}
