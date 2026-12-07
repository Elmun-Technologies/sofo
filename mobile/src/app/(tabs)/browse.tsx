/** Browse: every title we’ve checked, filtered by type, audio/subtitle language, free and service. */
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { api } from "@/api/client";
import type { AppBrowseFilters, AppCard } from "@/api/types";
import { TopBar } from "@/components/header";
import { PosterGrid } from "@/components/poster";
import { Chip, Empty, ErrorState, Loading, Pill, OfflineNote, SampleNote, ServiceMark, Split } from "@/components/ui";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { useApi } from "@/lib/use-api";
import { color, TAB_BAR_SPACE } from "@/theme";
import { useAppWidth } from "@/lib/layout";

export default function Browse() {
  const { width } = useAppWidth();
  const params = useLocalSearchParams<{ dub?: string; type?: string }>();
  const { prefs } = usePrefs();
  const e = EDITIONS[prefs.edition];
  const linkType = (v: string | undefined) => (v === "movie" || v === "tv" ? v : null);
  const [f, setF] = useState<AppBrowseFilters>({ type: linkType(params.type), dub: params.dub === "1", sub: false, free: false, service: null });
  // A deep link (e.g. "Just dubbed → Türkçe dublaj") sets the filter; adjust during render, not in an effect.
  const [link, setLink] = useState(`${params.dub}|${params.type}`);
  if (`${params.dub}|${params.type}` !== link) {
    setLink(`${params.dub}|${params.type}`);
    if (params.dub === "1") setF((x) => ({ ...x, dub: true }));
    if (linkType(params.type)) setF((x) => ({ ...x, type: linkType(params.type) }));
  }

  const key = `${prefs.edition}|${f.type}|${f.dub}|${f.sub}|${f.free}|${f.service}`;
  const first = useApi(key, () => api.browse(prefs.edition, f, 1));
  // Later pages belong to one filter set; a new key starts from page 1 again.
  const [extra, setExtra] = useState<{ key: string; page: number; cards: AppCard[]; hasMore: boolean }>({ key: "", page: 1, cards: [], hasMore: false });
  const pages = extra.key === key ? extra : { key, page: 1, cards: [] as AppCard[], hasMore: first.data?.hasMore ?? false };

  const loadMore = async () => {
    const next = pages.page + 1;
    const r = await api.browse(prefs.edition, f, next).catch(() => null);
    if (r) setExtra({ key, page: next, cards: [...pages.cards, ...r.titles], hasMore: r.hasMore });
  };
  const hasMore = pages.hasMore;
  const more = pages.cards;

  const patch = (p: Partial<AppBrowseFilters>) => setF((x) => ({ ...x, ...p }));
  const d = first.data;
  const cards = [...(d?.titles ?? []), ...more];
  const title = f.dub ? { light: "Every title in", bold: e.lensLabel } : f.free ? { light: "Free", bold: "tonight" } : { light: "Browse", bold: f.type === "tv" ? "series" : f.type === "movie" ? "movies" : "everything" };

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <TopBar />
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + 20 }} stickyHeaderIndices={[1]}>
        <View style={{ paddingHorizontal: 20, paddingTop: 6, paddingBottom: 14 }}>
          <Split light={title.light} bold={title.bold} size={34} />
        </View>
        <View style={{ backgroundColor: color.page, paddingBottom: 12, gap: 10 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
            <Chip label="All" on={f.type === null} onPress={() => patch({ type: null })} />
            <Chip label="Movies" on={f.type === "movie"} onPress={() => patch({ type: "movie" })} />
            <Chip label="Series" on={f.type === "tv"} onPress={() => patch({ type: "tv" })} />
            <Chip label={e.lensLabel} on={f.dub} onPress={() => patch({ dub: !f.dub })} />
            <Chip label={prefs.edition === "tr" ? "Türkçe altyazı" : "Spanish subtitles"} on={f.sub} onPress={() => patch({ sub: !f.sub })} />
            <Chip label="Free" on={f.free} onPress={() => patch({ free: !f.free })} />
          </ScrollView>
          {d?.services.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
              {d.services.map((s) => (
                <Chip key={s.slug} label={s.name} on={f.service === s.slug} onPress={() => patch({ service: f.service === s.slug ? null : s.slug })} leading={<ServiceMark service={s} size={20} />} />
              ))}
            </ScrollView>
          ) : null}
        </View>
        {!d && first.loading ? (
          <Loading />
        ) : !d ? (
          <ErrorState offline={first.error?.status === 0} onRetry={first.reload} />
        ) : cards.length === 0 ? (
          <Empty light="Nothing" bold="matches" body="No checked title meets every filter. Remove one to see more." action="Clear filters" onAction={() => setF({ type: null, dub: false, sub: false, free: false, service: null })} />
        ) : (
          <View style={{ gap: 20 }}>
            <SampleNote show={d.sample} />
            <OfflineNote savedAt={first.savedAt} onRetry={first.reload} />
            <PosterGrid cards={cards} pageWidth={width} />
            {hasMore ? <Pill kind="graphite" label="Show more" onPress={loadMore} style={{ marginHorizontal: 20 }} /> : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
