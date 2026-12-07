/** Title: short answer first, then every legal offer with its confirmed languages and check date. */
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api, img } from "@/api/client";
import type { AppOffer, AppTitle, LangState } from "@/api/types";
import { AnswerCard } from "@/components/answer";
import { IconBack, IconCheck, IconPlay, IconSave, IconShare } from "@/components/icons";
import { PosterRow } from "@/components/poster";
import { Seasons } from "@/components/seasons";
import { Badge, Empty, ErrorState, Loading, Pill, OfflineNote, SampleNote, ServiceMark, Split } from "@/components/ui";
import { changeWords, checkedLabel, langName, offerLabel, price, runtime, shortDate } from "@/lib/format";
import { openInApp, openService } from "@/lib/open";
import { linkEdition } from "@/lib/links";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { useApi } from "@/lib/use-api";
import { color, font, radius } from "@/theme";
import { useAppWidth } from "@/lib/layout";

function RoundButton({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: color.glass, borderWidth: 1, borderColor: color.lineStrong, alignItems: "center", justifyContent: "center" }}>
      {children}
    </Pressable>
  );
}

function LangCell({ state }: { state: LangState | undefined }) {
  if (state === "confirmed_yes") return <IconCheck size={18} />;
  return <Text style={{ fontFamily: font.bold, fontSize: 11, color: color.text3 }}>{state === "confirmed_no" ? "No" : "—"}</Text>;
}

function OfferRow({ o, t, cheapest }: { o: AppOffer; t: AppTitle; cheapest: boolean }) {
  const e = EDITIONS[t.edition.code === "us" ? "us" : "tr"];
  const l = t.edition.lang;
  const p = price(o.price, o.currency);
  return (
    <View style={{ padding: 14, borderRadius: radius.row, backgroundColor: cheapest ? "rgba(255,90,31,0.1)" : color.panel, borderWidth: 1, borderColor: cheapest ? "rgba(255,90,31,0.45)" : color.line, gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <ServiceMark service={o.service} size={40} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: font.heavy, fontSize: 15.5, color: color.text }}>{o.service.name}</Text>
          <Text style={{ fontFamily: font.semibold, fontSize: 12.5, color: color.text2 }}>
            {[offerLabel(o.type), p, o.quality?.toUpperCase()].filter(Boolean).join(" · ")}
          </Text>
        </View>
        {cheapest ? <Badge kind="new" label="Cheapest" small /> : null}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {o.audio[l] === "confirmed_yes" ? <Badge kind="dub" label={e.lensShort} small /> : <Badge kind="muted" label={`${langName(l)} audio not confirmed`} small />}
        {o.subtitle[l] === "confirmed_yes" ? <Badge kind="sub" label={t.edition.code === "us" ? "ES SUB" : "TR SUB"} small /> : null}
        {o.leavingAt ? <Badge kind="leaving" label={`Leaves ${shortDate(o.leavingAt)}`} small /> : null}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <Text style={{ fontFamily: font.medium, fontSize: 11.5, color: color.text3, flexShrink: 1 }}>{checkedLabel(o.checkedAt)}</Text>
        <Pill kind={cheapest ? "orange" : "graphite"} compact label={`Open ${o.service.name} ↗`} onPress={() => openService(o.url)} accessibilityLabel={`Open ${o.service.name} to watch, opens the service`} />
      </View>
    </View>
  );
}

export default function TitleScreen() {
  const { type, slug, edition } = useLocalSearchParams<{ type: string; slug: string; edition?: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useAppWidth();
  const { prefs, isSaved, toggleSaved } = usePrefs();
  // A web link or notification may name the edition (`?edition=us`): slugs are per edition.
  const ed = linkEdition(edition) ?? prefs.edition;
  const e = EDITIONS[ed];
  const q = useApi(`${ed}/${type}/${slug}`, () => api.title(ed, type ?? "", slug ?? ""));
  const t = q.data;

  const back = () => (router.canGoBack() ? router.back() : router.replace("/"));
  const topBar = (
    <View style={{ position: "absolute", top: insets.top + 6, left: 16, right: 16, flexDirection: "row", justifyContent: "space-between", zIndex: 5 }}>
      <RoundButton label="Back" onPress={back}>
        <IconBack />
      </RoundButton>
      {t ? (
        <View style={{ flexDirection: "row", gap: 10 }}>
          <RoundButton label="Share" onPress={() => router.push({ pathname: "/share/[type]/[slug]", params: { type: t.type, slug: t.slug, edition: ed } })}>
            <IconShare size={20} />
          </RoundButton>
          <RoundButton label={isSaved(t.id) ? "Remove from My list" : "Save to My list"} onPress={() => toggleSaved(t.id)}>
            <IconSave size={20} filled={isSaved(t.id)} color={isSaved(t.id) ? color.orange : color.text} />
          </RoundButton>
        </View>
      ) : null}
    </View>
  );

  if (!t) {
    return (
      <View style={{ flex: 1, backgroundColor: color.page }}>
        {topBar}
        {q.loading ? (
          <Loading />
        ) : q.error?.status === 404 ? (
          <Empty light="Sofo hasn’t" bold="checked this yet" body={`We only show titles we’ve checked in ${e.inName}. We never guess whether something is available.`} action="Back" onAction={back} />
        ) : (
          <ErrorState offline={q.error?.status === 0} onRetry={q.reload} />
        )}
      </View>
    );
  }

  const heroH = Math.round(Math.min(width * 0.95, 560));
  const backdrop = img(t.backdrop ?? t.poster);
  const poster = img(t.poster);
  const best = t.answer.best;
  const facts = [t.year, t.type === "tv" ? (t.seasons.length ? `${t.seasons.length} season${t.seasons.length > 1 ? "s" : ""}` : "Series") : runtime(t.runtimeMin), t.ageRating, t.genres.slice(0, 2).join(", "), t.score ? `★ ${t.score.toFixed(1)}` : null].filter(Boolean);
  const langs = [...new Set(t.offers.flatMap((o) => [...Object.keys(o.audio), ...Object.keys(o.subtitle)]))].sort((a, b) => Number(b === t.edition.lang) - Number(a === t.edition.lang));

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      {topBar}
      <ScrollView contentContainerStyle={{ paddingBottom: (best ? 110 : 40) + insets.bottom }}>
        <View style={{ height: heroH, backgroundColor: color.cinema }}>
          {backdrop ? <Image source={{ uri: backdrop }} style={{ width: "100%", height: heroH }} contentFit="cover" transition={250} alt="" accessibilityLabel="" /> : null}
          <LinearGradient colors={["rgba(10,11,13,0.35)", "rgba(10,11,13,0.15)", "rgba(10,11,13,0.9)", color.page]} locations={[0, 0.3, 0.8, 1]} style={{ position: "absolute", inset: 0 }} />
          <View style={{ position: "absolute", left: 20, right: 20, bottom: 18, flexDirection: "row", gap: 16, alignItems: "flex-end" }}>
            {poster ? <Image source={{ uri: poster }} style={{ width: 96, height: 144, borderRadius: 14, borderWidth: 1, borderColor: color.lineStrong }} contentFit="cover" alt="" accessibilityLabel="" /> : null}
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ fontFamily: font.heavy, fontSize: 28, lineHeight: 32, color: color.text, letterSpacing: -0.6 }} accessibilityRole="header">
                {t.name}
              </Text>
              {t.originalName ? <Text style={{ fontFamily: font.medium, fontSize: 13, color: color.text2 }}>{t.originalName}</Text> : null}
              <Text style={{ fontFamily: font.semibold, fontSize: 12.5, color: color.text2 }}>{facts.join(" · ")}</Text>
            </View>
          </View>
        </View>

        <View style={{ paddingHorizontal: 20, gap: 26, marginTop: 8 }}>
          <SampleNote show={t.sample} flush />
          <OfflineNote savedAt={q.savedAt} onRetry={q.reload} flush />
          <AnswerCard t={t} />

          <View style={{ gap: 12 }}>
            <Split light="Where to" bold="watch" />
            {t.offers.length === 0 ? (
              <Text style={{ fontFamily: font.medium, fontSize: 14, color: color.text2 }}>No active offer at the last check ({checkedLabel(t.checkedAt).toLowerCase()}).</Text>
            ) : (
              t.offers.map((o, i) => <OfferRow key={`${o.service.slug}-${o.type}-${o.quality}-${i}`} o={o} t={t} cheapest={!!best && o.url === best.url && o.service.slug === best.service.slug && o.type === best.type} />)
            )}
            {t.notOn.length ? (
              <Text style={{ fontFamily: font.medium, fontSize: 12.5, lineHeight: 18, color: color.text3 }}>
                Not on {t.notOn.map((s) => s.name).join(", ")} at the last check.
              </Text>
            ) : null}
          </View>

          {langs.length ? (
            <View style={{ gap: 12 }}>
              <Split light="Languages," bold="confirmed" />
              <View style={{ borderRadius: radius.row, backgroundColor: color.panel, borderWidth: 1, borderColor: color.line, overflow: "hidden" }}>
                <View style={{ flexDirection: "row", paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: color.line }}>
                  <Text style={{ flex: 1, fontFamily: font.heavy, fontSize: 11, letterSpacing: 0.8, color: color.text3 }}>LANGUAGE</Text>
                  {t.offers.slice(0, 3).map((o, i) => (
                    <Text key={i} numberOfLines={1} style={{ width: 74, textAlign: "center", fontFamily: font.heavy, fontSize: 11, color: color.text3 }}>
                      {o.service.name}
                    </Text>
                  ))}
                </View>
                {langs.slice(0, 8).map((l) =>
                  (["audio", "subtitle"] as const).map((kind) => (
                    <View key={`${l}-${kind}`} style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 14, height: 40, borderBottomWidth: 1, borderBottomColor: color.line }}>
                      <Text style={{ flex: 1, fontFamily: l === t.edition.lang ? font.heavy : font.semibold, fontSize: 13, color: l === t.edition.lang ? color.text : color.text2 }}>
                        {langName(l)} {kind === "audio" ? "audio" : "subtitles"}
                      </Text>
                      {t.offers.slice(0, 3).map((o, i) => (
                        <View key={i} style={{ width: 74, alignItems: "center" }}>
                          <LangCell state={kind === "audio" ? o.audio[l] : o.subtitle[l]} />
                        </View>
                      ))}
                    </View>
                  )),
                )}
                <Text style={{ padding: 12, fontFamily: font.medium, fontSize: 11.5, lineHeight: 16, color: color.text3 }}>✓ = listed by the service. — = not confirmed by the service (it may still exist).</Text>
              </View>
            </View>
          ) : null}
        </View>

        {t.seasons.length ? (
          <View style={{ marginTop: 26 }}>
            <Seasons key={t.id} seasons={t.seasons} lens={e.lensLabel} />
          </View>
        ) : null}

        <View style={{ paddingHorizontal: 20, gap: 26, marginTop: 26 }}>
          {t.overview ? (
            <View style={{ gap: 10 }}>
              <Split light="The" bold="story" />
              <Text style={{ fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.text2 }}>{t.overview}</Text>
              {t.trailer ? <Pill kind="graphite" compact label="Official trailer" icon={<IconPlay size={14} />} onPress={() => openInApp(`https://www.youtube.com/watch?v=${t.trailer!.youtubeKey}`)} style={{ alignSelf: "flex-start" }} /> : null}
            </View>
          ) : null}

          {t.events.length ? (
            <View style={{ gap: 12 }}>
              <Split light="What" bold="changed" />
              <View style={{ borderLeftWidth: 2, borderLeftColor: color.raised, marginLeft: 5, paddingLeft: 16, gap: 14 }}>
                {t.events.slice(0, 8).map((ev, i) => (
                  <View key={i}>
                    <View style={{ position: "absolute", left: -22, top: 5, width: 10, height: 10, borderRadius: 5, backgroundColor: ev.kind === "removed" ? color.text3 : ev.kind === "leaving_announced" ? color.leaving : color.available }} />
                    <Text style={{ fontFamily: font.bold, fontSize: 14, color: color.text }}>{changeWords(ev.kind, ev.service, ev.lang ? `${langName(ev.lang)} audio` : e.lensLabel)}</Text>
                    <Text style={{ fontFamily: font.medium, fontSize: 12, color: color.text3 }}>{shortDate(ev.at)}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {t.cast.length ? (
            <View style={{ gap: 10 }}>
              <Split light="Cast &" bold="crew" />
              <Text style={{ fontFamily: font.medium, fontSize: 14, lineHeight: 21, color: color.text2 }}>
                {t.cast.map((c) => c.name).join(" · ")}
              </Text>
            </View>
          ) : null}
        </View>

        {t.similar.length ? (
          <View style={{ marginTop: 28, gap: 12 }}>
            <View style={{ paddingHorizontal: 20 }}>
              <Split light="More" bold="like this" />
            </View>
            <PosterRow cards={t.similar} width={112} edition={ed} />
          </View>
        ) : null}

        <Pressable onPress={() => openInApp(t.webUrl)} accessibilityRole="link" style={{ marginTop: 26, paddingHorizontal: 20 }}>
          <Text style={{ fontFamily: font.bold, fontSize: 13, color: color.accentText }}>Something wrong? Report it on sofo ↗</Text>
        </Pressable>
      </ScrollView>

      {best ? (
        <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12, paddingBottom: insets.bottom + 12, backgroundColor: "rgba(10,11,13,0.92)", borderTopWidth: 1, borderTopColor: color.line }}>
          <Pill kind="orange" label={`Watch on ${best.service.name} ↗`} onPress={() => openService(best.url)} accessibilityLabel={`Watch on ${best.service.name}, opens the service`} />
        </View>
      ) : null}
    </View>
  );
}
