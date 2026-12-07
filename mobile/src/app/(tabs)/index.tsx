/** Tonight: what to watch now, on the user’s services, in their audio language. */
import { router } from "expo-router";
import { useEffect } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { api } from "@/api/client";
import { TopBar } from "@/components/header";
import { HeroCarousel } from "@/components/hero";
import { LiveStrip } from "@/components/live-strip";
import { PosterRow } from "@/components/poster";
import { Empty, ErrorState, Loading, Pill, OfflineNote, SampleNote, SectionHead } from "@/components/ui";
import { daysUntil, shortDate } from "@/lib/format";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { useApi } from "@/lib/use-api";
import { ensureBackgroundRefresh } from "@/lib/notify";
import { widgetFromHome, widgetLens } from "@/lib/widget-data";
import { updateTonightWidget } from "@/widgets/tonight";
import { color, TAB_BAR_SPACE } from "@/theme";

export default function Tonight() {
  const { prefs } = usePrefs();
  const e = EDITIONS[prefs.edition];
  const home = useApi(`${prefs.edition}|${prefs.services.join(",")}`, () => api.home(prefs.edition, prefs.services));
  const d = home.data;

  // Home-screen widget: only a live answer (never an offline copy), so its "Checked" time stays true.
  useEffect(() => {
    if (!d || home.savedAt) return;
    updateTonightWidget(widgetFromHome(d, { services: prefs.services, lens: widgetLens(prefs.edition, e), now: new Date() }));
    void ensureBackgroundRefresh();
  }, [d, home.savedAt, prefs.services, prefs.edition, e]);

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <TopBar />
      {!d && home.loading ? (
        <Loading />
      ) : !d ? (
        <ErrorState offline={home.error?.status === 0} onRetry={home.reload} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + 20, gap: 30 }} refreshControl={<RefreshControl refreshing={home.loading} onRefresh={home.reload} tintColor={color.orange} />}>
          <View>
            <SampleNote show={d.sample} />
            <OfflineNote savedAt={home.savedAt} onRetry={home.reload} />
            <HeroCarousel items={d.hero} />
          </View>
          <LiveStrip items={d.live} />
          {prefs.services.length > 0 ? (
            <View>
              <SectionHead light="Tonight on" bold="your services" action="Browse" onAction={() => router.navigate("/browse")} />
              {d.yours.length ? (
                <PosterRow cards={d.yours} />
              ) : (
                <Empty light="Nothing" bold="checked yet" body="We haven’t confirmed titles on your services in this country yet. Try Browse for everything we’ve checked." />
              )}
            </View>
          ) : (
            <View style={{ paddingHorizontal: 20 }}>
              <Pill kind="graphite" label="Pick your services for a personal row" onPress={() => router.push("/settings")} />
            </View>
          )}
          {d.leaving.length ? (
            <View>
              <SectionHead light="Last" bold="chance" action="Calendar" onAction={() => router.push({ pathname: "/changes", params: { kind: "leaving" } })} />
              <PosterRow
                cards={d.leaving.map((l) => l.card)}
                extra={(_, i) => {
                  const l = d.leaving[i];
                  if (!l) return undefined;
                  const n = daysUntil(l.leavingAt);
                  return { kind: "leaving", label: n <= 1 ? "Leaves today" : n <= 7 ? `${n} days left` : `Leaves ${shortDate(l.leavingAt)}` };
                }}
              />
            </View>
          ) : null}
          {d.justDubbed.length ? (
            <View>
              <SectionHead light="Just" bold={prefs.edition === "tr" ? "dubbed" : "in Spanish"} action={e.lensLabel} onAction={() => router.push("/dub")} />
              <PosterRow cards={d.justDubbed} />
            </View>
          ) : null}
          {d.trending.length ? (
            <View>
              <SectionHead light="Trending" bold="now" />
              <PosterRow cards={d.trending} />
            </View>
          ) : null}
          {d.newThisWeek.length ? (
            <View>
              <SectionHead light="New" bold="this week" action="Calendar" onAction={() => router.push({ pathname: "/changes", params: { kind: "new" } })} />
              <PosterRow cards={d.newThisWeek} extra={() => ({ kind: "new", label: "New" })} />
            </View>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
}
