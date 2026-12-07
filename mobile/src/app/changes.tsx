/** New & leaving calendar: dated changes, grouped by day. */
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { api, img } from "@/api/client";
import type { AppChanges } from "@/api/types";
import { titleHref } from "@/components/poster";
import { StackHeader } from "@/components/stack-header";
import { Badge, Chip, Empty, ErrorState, Loading, OfflineNote, SampleNote } from "@/components/ui";
import { changeWords, daysUntil, shortDate } from "@/lib/format";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { useApi } from "@/lib/use-api";
import { color, font, radius } from "@/theme";

type Item = AppChanges["items"][number];

export default function Changes() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const [kind, setKind] = useState<"new" | "leaving">(params.kind === "leaving" ? "leaving" : "new");
  const { prefs } = usePrefs();
  const e = EDITIONS[prefs.edition];
  const q = useApi(`${prefs.edition}:${kind}`, () => api.changes(prefs.edition, kind));

  const days = new Map<string, Item[]>();
  for (const it of q.data?.items ?? []) {
    const d = shortDate(kind === "leaving" && it.leavingAt ? it.leavingAt : it.at);
    days.set(d, [...(days.get(d) ?? []), it]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <StackHeader light={kind === "new" ? "New on" : "Leaving"} bold={kind === "new" ? "streaming" : "soon"} />
      <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: 20, paddingBottom: 12 }}>
        <Chip label="New" on={kind === "new"} onPress={() => setKind("new")} />
        <Chip label="Leaving" on={kind === "leaving"} onPress={() => setKind("leaving")} />
      </View>
      {!q.data && q.loading ? (
        <Loading />
      ) : !q.data ? (
        <ErrorState offline={q.error?.status === 0} onRetry={q.reload} />
      ) : q.data.items.length === 0 ? (
        <Empty light="Nothing" bold={kind === "new" ? "new yet" : "leaving"} body={kind === "new" ? "No confirmed arrivals in the last 30 days." : "No service has announced a leaving date for a title we track."} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 40, gap: 20 }}>
          <SampleNote show={q.data.sample} />
          <OfflineNote savedAt={q.savedAt} onRetry={q.reload} />
          {[...days].map(([day, items]) => (
            <View key={day} style={{ paddingHorizontal: 20, gap: 10 }}>
              <Text style={{ fontFamily: font.heavy, fontSize: 13, letterSpacing: 0.6, color: kind === "leaving" ? color.leaving : color.available }}>{day.toUpperCase()}</Text>
              {items.map((it, i) => {
                const poster = img(it.card?.poster);
                const n = it.leavingAt ? daysUntil(it.leavingAt) : null;
                return (
                  <Pressable key={`${it.titleId}-${i}`} onPress={() => router.push(titleHref(it))} accessibilityRole="link" style={{ flexDirection: "row", gap: 12, alignItems: "center", padding: 10, borderRadius: radius.row, backgroundColor: color.panel, borderWidth: 1, borderColor: color.line }}>
                    {poster ? <Image source={{ uri: poster }} style={{ width: 44, height: 66, borderRadius: 9 }} contentFit="cover" alt="" accessibilityLabel="" /> : <View style={{ width: 44, height: 66, borderRadius: 9, backgroundColor: color.surface }} />}
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={{ fontFamily: font.heavy, fontSize: 15, color: color.text }} numberOfLines={1}>
                        {it.name}
                      </Text>
                      <Text style={{ fontFamily: font.semibold, fontSize: 12.5, color: color.text2 }} numberOfLines={1}>
                        {changeWords(it.kind, it.service, e.lensLabel)}
                      </Text>
                    </View>
                    {it.card?.dub ? <Badge kind="dub" label={e.lensShort} small /> : null}
                    {n !== null ? <Badge kind="leaving" label={n <= 1 ? "Today" : `${n} d`} small /> : null}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
