import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Animated, FlatList, Pressable, Text, View } from "react-native";
import { img } from "@/api/client";
import type { AppCard } from "@/api/types";
import { useReducedMotion } from "@/lib/motion";
import { EDITIONS, usePrefs, type EditionCode } from "@/lib/prefs";
import { color, font, radius } from "@/theme";
import { Badge } from "./ui";
import { gridColumns } from "@/lib/layout";

export function titleHref(c: { type: string; slug: string }, edition?: EditionCode) {
  return { pathname: "/title/[type]/[slug]" as const, params: edition ? { type: c.type, slug: c.slug, edition } : { type: c.type, slug: c.slug } };
}

/** Global audio lens: dub-confirmed titles first, then subtitles, keeping the server’s order inside each group. */
export function byLens<T extends { dub: boolean; sub: boolean }>(cards: T[], lens: boolean): T[] {
  if (!lens) return cards;
  const rank = (c: T) => (c.dub ? 0 : c.sub ? 1 : 2);
  return cards
    .map((c, i) => ({ c, i }))
    .sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
    .map((x) => x.c);
}

/** `edition` = the edition the cards come from when it isn't the user's own (a title opened from a link). */
export function PosterCard({ card, width = 124, extra, edition }: { card: AppCard; width?: number; extra?: { kind: "leaving" | "new"; label: string }; edition?: EditionCode }) {
  const { prefs } = usePrefs();
  const code = edition ?? prefs.edition;
  const lens = EDITIONS[code];
  const reduced = useReducedMotion();
  const lift = useState(() => new Animated.Value(0))[0];
  const to = (v: number) => (reduced ? undefined : Animated.spring(lift, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start());
  const uri = img(card.poster);
  const height = Math.round(width * 1.5);
  const subShort = code === "tr" ? "TR SUB" : "ES SUB";
  const meta = [card.year, card.services[0]?.name].filter(Boolean).join(" · ");
  // The label repeats what the card shows, in the same order (voice control: "tap TR DUB Arcane"), then says the badge in words.
  const badge = card.dub ? lens.lensShort : card.sub ? subShort : null;
  const words = card.dub ? lens.lensLabel : card.sub ? (code === "tr" ? "Türkçe altyazı" : "Spanish subtitles") : null;
  const label = [badge, card.free ? "Free" : null, extra?.label, card.name, meta, words].filter(Boolean).join(", ");

  return (
    <Pressable
      onPress={() => router.push(titleHref(card, edition))}
      onPressIn={() => to(1)}
      onPressOut={() => to(0)}
      accessibilityRole="link"
      accessibilityLabel={label}
      style={{ width }}
    >
      {({ pressed }) => (
        <>
          <Animated.View
            style={{
              borderRadius: radius.card,
              transform: [{ translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }],
              shadowColor: color.orange,
              // Orange glow only while pressed (canvas: "Posters lift 4 px with an orange glow on press").
              shadowOpacity: pressed ? 0.45 : 0,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 6 },
            }}
          >
            <View style={{ width, height, borderRadius: radius.card, overflow: "hidden", backgroundColor: color.surface, borderWidth: 1, borderColor: color.line }}>
              {uri ? (
                <Image source={{ uri }} style={{ width, height }} contentFit="cover" transition={180} alt="" accessibilityLabel="" />
              ) : (
                <Text style={{ fontFamily: font.heavy, color: color.text3, padding: 10, fontSize: 13 }}>{card.name}</Text>
              )}
              <View style={{ position: "absolute", left: 7, top: 7, gap: 4 }}>
                {card.dub ? <Badge kind="dub" label={lens.lensShort} small /> : card.sub ? <Badge kind="sub" label={subShort} small /> : null}
                {card.free ? <Badge kind="free" label="Free" small /> : null}
              </View>
              {extra ? (
                <View style={{ position: "absolute", left: 7, bottom: 7 }}>
                  <Badge kind={extra.kind} label={extra.label} small />
                </View>
              ) : null}
            </View>
          </Animated.View>
          <Text numberOfLines={1} style={{ fontFamily: font.heavy, fontSize: 13.5, color: color.text, marginTop: 8 }}>
            {card.name}
          </Text>
          <Text numberOfLines={1} style={{ fontFamily: font.semibold, fontSize: 12, color: color.text3, marginTop: 1 }}>
            {meta}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function PosterRow({ cards, width, extra, edition }: { cards: AppCard[]; width?: number; extra?: (c: AppCard, i: number) => { kind: "leaving" | "new"; label: string } | undefined; edition?: EditionCode }) {
  const { prefs } = usePrefs();
  const sorted = byLens(cards, prefs.lens);
  return (
    <FlatList
      horizontal
      data={sorted}
      keyExtractor={(c) => String(c.id)}
      renderItem={({ item, index }) => <PosterCard card={item} width={width} extra={extra?.(item, index)} edition={edition} />}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
    />
  );
}

/** Poster grid for Browse / hub / My list: 3 columns on phones, 4 in the wide (tablet) column. */
export function PosterGrid({ cards, columns, gap = 12, pageWidth }: { cards: AppCard[]; columns?: number; gap?: number; pageWidth: number }) {
  columns ??= gridColumns(pageWidth);
  const w = Math.floor((pageWidth - 40 - gap * (columns - 1)) / columns);
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap, paddingHorizontal: 20 }}>
      {cards.map((c) => (
        <PosterCard key={c.id} card={c} width={w} />
      ))}
    </View>
  );
}
