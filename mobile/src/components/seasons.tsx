/** Series seasons: newest first, the edition-language dub per season (only when the service lists it per season), episodes. */
import { Image } from "expo-image";
import { useRef, useState } from "react";
import { Pressable, ScrollView, Text, View, type ScrollViewInstance } from "react-native";
import { img } from "@/api/client";
import type { AppSeason } from "@/api/types";
import { Split } from "@/components/ui";
import { shortDate } from "@/lib/format";
import { color, font, radius } from "@/theme";

const EPISODES_SHOWN = 8;
const CHIP = 208;
const GAP = 10;

function dubWords(s: AppSeason, lens: string): { text: string; tone: string } | null {
  if (s.dub === null) return null;
  if (s.dub === "yes") return { text: lens, tone: color.dub };
  if (s.dub === "no") return { text: "No dub", tone: color.text3 };
  return { text: s.services.length ? "Dub not confirmed" : "Not on a service", tone: color.leaving };
}

function facts(s: AppSeason): string {
  return [s.year, s.episodeCount ? `${s.episodeCount} episodes` : null].filter(Boolean).join(" · ");
}

export function Seasons({ seasons, lens }: { seasons: AppSeason[]; lens: string }) {
  const newestFirst = [...seasons].reverse();
  const [picked, setPicked] = useState(() => (newestFirst.find((s) => s.episodes.length > 0) ?? newestFirst[0])?.number ?? null);
  const [all, setAll] = useState(false);
  const strip = useRef<ScrollViewInstance>(null);
  if (!newestFirst.length) return null;
  const sel = newestFirst.find((s) => s.number === picked) ?? newestFirst[0]!;
  const episodes = all ? sel.episodes : sel.episodes.slice(0, EPISODES_SHOWN);
  const d = dubWords(sel, lens);

  return (
    <View style={{ gap: 12 }}>
      <View style={{ paddingHorizontal: 20 }}>
        <Split light="Seasons &" bold="episodes" />
      </View>
      <ScrollView
        ref={strip}
        accessibilityRole="tablist"
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: GAP }}
        // The default season (newest with episodes) may sit far right of the newest: bring it into view once.
        onLayout={() => strip.current?.scrollTo({ x: Math.max(0, newestFirst.findIndex((s) => s.number === picked) * (CHIP + GAP) - 40), animated: false })}
      >
        {newestFirst.map((s) => {
          const on = s.number === sel.number;
          const w = dubWords(s, lens);
          const poster = img(s.poster);
          return (
            <Pressable
              key={s.number}
              onPress={() => {
                setPicked(s.number);
                setAll(false);
              }}
              accessibilityRole="tab"
              aria-selected={on}
              accessibilityLabel={[`Season ${s.number}`, facts(s), w?.text].filter(Boolean).join(", ")}
              style={{ width: CHIP, flexDirection: "row", gap: 12, alignItems: "center", padding: 8, borderRadius: 20, backgroundColor: on ? color.surface : color.panel, borderWidth: 1, borderColor: on ? color.text : color.line }}
            >
              <View style={{ width: 58, height: 86, borderRadius: 12, overflow: "hidden", backgroundColor: color.raised }}>
                {poster ? <Image source={{ uri: poster }} style={{ width: 58, height: 86 }} contentFit="cover" alt="" accessibilityLabel="" /> : null}
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ fontFamily: font.heavy, fontSize: 15.5, color: color.text }}>Season {s.number}</Text>
                <Text style={{ fontFamily: font.medium, fontSize: 12, color: color.text3 }}>{facts(s) || " "}</Text>
                {w ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: w.tone }} />
                    <Text style={{ fontFamily: font.bold, fontSize: 11.5, color: w.tone }}>{w.text}</Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        {d && sel.services.length ? (
          <Text style={{ fontFamily: font.medium, fontSize: 12.5, lineHeight: 18, color: color.text3 }}>
            Season {sel.number} on {sel.services.map((x) => x.name).join(", ")}
            {sel.dub === "yes" ? ` · ${lens} listed by the service` : sel.dub === "unknown" ? ` · ${lens} not confirmed by the service` : ""}
          </Text>
        ) : null}
        {episodes.length ? (
          <View style={{ borderRadius: radius.row, backgroundColor: color.panel, borderWidth: 1, borderColor: color.line, overflow: "hidden" }}>
            {episodes.map((ep, i) => (
              <View key={ep.number} style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 14, paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderTopColor: color.line }}>
                <Text style={{ width: 24, fontFamily: font.heavy, fontSize: 14, color: color.text3, fontVariant: ["tabular-nums"] }}>{ep.number}</Text>
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ fontFamily: font.bold, fontSize: 14, color: color.text }}>
                    {ep.name ?? `Episode ${ep.number}`}
                  </Text>
                  <Text style={{ fontFamily: font.medium, fontSize: 12, color: color.text3 }}>
                    {[ep.airDate ? shortDate(ep.airDate) : null, ep.runtimeMin ? `${ep.runtimeMin}m` : null].filter(Boolean).join(" · ") || " "}
                  </Text>
                </View>
                {ep.score ? <Text style={{ fontFamily: font.semibold, fontSize: 12, color: color.text2 }}>★ {ep.score.toFixed(1)}</Text> : null}
              </View>
            ))}
            {sel.episodes.length > EPISODES_SHOWN ? (
              <Pressable onPress={() => setAll((v) => !v)} accessibilityRole="button" style={{ paddingVertical: 12, alignItems: "center", borderTopWidth: 1, borderTopColor: color.line }}>
                <Text style={{ fontFamily: font.heavy, fontSize: 13, color: color.accentText }}>{all ? "Show fewer" : `All episodes of season ${sel.number}`}</Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <Text style={{ fontFamily: font.medium, fontSize: 13, color: color.text3 }}>Episode list not loaded for season {sel.number} yet.</Text>
        )}
      </View>
    </View>
  );
}
