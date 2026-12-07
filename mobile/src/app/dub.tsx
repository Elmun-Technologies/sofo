/** The audio hub: "Türkçe dublaj" (TR) / "Spanish audio" (US) — only titles whose service confirms the dub. */
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { api } from "@/api/client";
import { PosterGrid, PosterRow } from "@/components/poster";
import { StackHeader } from "@/components/stack-header";
import { Chip, Empty, ErrorState, Loading, Pill, OfflineNote, SampleNote, SectionHead } from "@/components/ui";
import { daysUntil, shortDate } from "@/lib/format";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { useApi } from "@/lib/use-api";
import { color, font } from "@/theme";
import { useAppWidth } from "@/lib/layout";

export default function DubHub() {
  const { width } = useAppWidth();
  const { prefs } = usePrefs();
  const e = EDITIONS[prefs.edition];
  const [type, setType] = useState<"movie" | "tv" | null>(null);
  const home = useApi(`dubhome:${prefs.edition}`, () => api.home(prefs.edition, []));
  const leaving = useApi(`dubleaving:${prefs.edition}`, () => api.changes(prefs.edition, "leaving"));
  const grid = useApi(`dubgrid:${prefs.edition}:${type}`, () => api.browse(prefs.edition, { dub: true, type }, 1));
  const leavingDub = (leaving.data?.items ?? []).filter((x) => x.card?.dub);

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <StackHeader light="Every title in" bold={e.lensLabel} />
      {!grid.data && grid.loading ? (
        <Loading />
      ) : !grid.data ? (
        <ErrorState offline={grid.error?.status === 0} onRetry={grid.reload} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 48, gap: 28 }}>
          <View style={{ paddingHorizontal: 20, gap: 12 }}>
            <Text style={{ fontFamily: font.medium, fontSize: 14.5, lineHeight: 21, color: color.text2 }}>
              Only titles where the service itself lists {e.lensLabel.toLowerCase()}. If a service doesn’t list it, the title isn’t here — that doesn’t mean the dub doesn’t exist.
            </Text>
            <SampleNote show={grid.data.sample} />
            <OfflineNote savedAt={grid.savedAt ?? home.savedAt ?? leaving.savedAt} onRetry={grid.reload} />
          </View>
          {home.data?.justDubbed.length ? (
            <View>
              <SectionHead light="Just" bold="added" />
              <PosterRow cards={home.data.justDubbed} />
            </View>
          ) : null}
          {leavingDub.length ? (
            <View>
              <SectionHead light="Leaving" bold="soon" action="Calendar" onAction={() => router.push({ pathname: "/changes", params: { kind: "leaving" } })} />
              <PosterRow
                cards={leavingDub.flatMap((x) => (x.card ? [x.card] : []))}
                extra={(c) => {
                  const it = leavingDub.find((x) => x.card?.id === c.id);
                  if (!it?.leavingAt) return undefined;
                  const n = daysUntil(it.leavingAt);
                  return { kind: "leaving", label: n <= 7 ? `${Math.max(n, 0)} days left` : `Leaves ${shortDate(it.leavingAt)}` };
                }}
              />
            </View>
          ) : null}
          <View style={{ gap: 14 }}>
            <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: 20 }}>
              <Chip label="All" on={type === null} onPress={() => setType(null)} />
              <Chip label="Movies" on={type === "movie"} onPress={() => setType("movie")} />
              <Chip label="Series" on={type === "tv"} onPress={() => setType("tv")} />
            </View>
            {grid.data.titles.length ? (
              <PosterGrid cards={grid.data.titles} pageWidth={width} />
            ) : (
              <Empty light="Nothing" bold="confirmed yet" body={`No ${type === "tv" ? "series" : type === "movie" ? "movie" : "title"} with confirmed ${e.lensLabel.toLowerCase()} in ${e.inName} yet.`} />
            )}
            {grid.data.hasMore ? <Pill kind="graphite" label="See all in Browse" onPress={() => router.navigate({ pathname: "/browse", params: { dub: "1" } })} style={{ marginHorizontal: 20 }} /> : null}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
