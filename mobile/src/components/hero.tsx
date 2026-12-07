/** Tonight hero: drifting backdrop (Ken Burns), the short answer and one legal CTA. */
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Animated, Easing, FlatList, Pressable, Text, View } from "react-native";
import { img } from "@/api/client";
import type { AppHero } from "@/api/types";
import { offerLabel, runtime } from "@/lib/format";
import { openService } from "@/lib/open";
import { useReducedMotion } from "@/lib/motion";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { color, font, radius } from "@/theme";
import { IconSave } from "./icons";
import { titleHref } from "./poster";
import { Badge, Pill } from "./ui";
import { useAppWidth } from "@/lib/layout";

function Drift({ uri, w, h }: { uri: string | null; w: number; h: number }) {
  const reduced = useReducedMotion();
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 18_000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 18_000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduced, v]);
  if (!uri) return <View style={{ width: w, height: h, backgroundColor: color.cinema }} />;
  return (
    <Animated.View style={{ width: w, height: h, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.04, 1.14] }) }, { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, -12] }) }] }}>
      <Image source={{ uri }} style={{ width: w, height: h }} contentFit="cover" transition={250} alt="" accessibilityLabel="" />
    </Animated.View>
  );
}

export function HeroCarousel({ items }: { items: AppHero[] }) {
  const { width } = useAppWidth();
  const { prefs, isSaved, toggleSaved } = usePrefs();
  const e = EDITIONS[prefs.edition];
  const [index, setIndex] = useState(0);
  // Full column width (a narrower card would show a clipped slice of the next one); height capped for tablets.
  const w = width;
  const h = Math.round(Math.min(w * 1.22, 620));
  if (!items.length) return null;
  return (
    <View>
      <FlatList
        data={items}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(x) => String(x.card.id)}
        onMomentumScrollEnd={(ev) => setIndex(Math.round(ev.nativeEvent.contentOffset.x / w))}
        getItemLayout={(_, i) => ({ length: w, offset: w * i, index: i })}
        renderItem={({ item }) => {
          const c = item.card;
          const facts = [c.year, runtime(item.runtimeMin), c.genres[0]].filter(Boolean).join(" · ");
          return (
            <View style={{ width: w, height: h, overflow: "hidden", backgroundColor: color.cinema }}>
              <Drift uri={img(c.backdrop ?? c.poster)} w={w} h={h} />
              <LinearGradient colors={["rgba(10,11,13,0.1)", "rgba(10,11,13,0.25)", "rgba(10,11,13,0.92)", color.page]} locations={[0, 0.35, 0.78, 1]} style={{ position: "absolute", inset: 0 }} />
              <View style={{ position: "absolute", left: 20, right: 20, bottom: 26, gap: 10 }}>
                <View style={{ flexDirection: "row", gap: 6 }}>
                  {c.dub ? <Badge kind="dub" label={e.lensShort} /> : c.sub ? <Badge kind="sub" label={prefs.edition === "tr" ? "TR SUB" : "ES SUB"} /> : null}
                  {c.free ? <Badge kind="free" label="Free" /> : null}
                </View>
                <Pressable onPress={() => router.push(titleHref(c))} accessibilityRole="link">
                  <Text style={{ fontFamily: font.heavy, fontSize: 34, lineHeight: 38, color: color.text, letterSpacing: -0.8 }} numberOfLines={2}>
                    {c.name}
                  </Text>
                </Pressable>
                {facts ? <Text style={{ fontFamily: font.semibold, fontSize: 13, color: color.text2 }}>{facts}</Text> : null}
                {item.best ? (
                  <Text style={{ fontFamily: font.medium, fontSize: 14, color: color.text2, lineHeight: 20 }}>
                    {offerLabel(item.best.type)} on <Text style={{ fontFamily: font.heavy, color: color.text }}>{item.best.service.name}</Text>
                    {item.best.audio ? ` · ${e.lensLabel}` : item.best.subtitle ? " · subtitles" : ""}
                  </Text>
                ) : null}
                <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
                  {item.best ? (
                    <Pill kind="orange" label={`Watch on ${item.best.service.name} ↗`} onPress={() => openService(item.best!.url)} style={{ flex: 1 }} accessibilityLabel={`Watch on ${item.best.service.name}, opens the service`} />
                  ) : (
                    <Pill kind="white" label="Where to watch" onPress={() => router.push(titleHref(c))} style={{ flex: 1 }} />
                  )}
                  <Pressable
                    onPress={() => toggleSaved(c.id)}
                    accessibilityRole="button"
                    accessibilityLabel={isSaved(c.id) ? "Remove from My list" : "Save to My list"}
                    style={{ width: 52, height: 52, borderRadius: radius.pill, backgroundColor: color.glass, borderWidth: 1, borderColor: color.lineStrong, alignItems: "center", justifyContent: "center" }}
                  >
                    <IconSave filled={isSaved(c.id)} color={isSaved(c.id) ? color.orange : color.text} />
                  </Pressable>
                </View>
              </View>
            </View>
          );
        }}
      />
      {items.length > 1 ? (
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, marginTop: -8 }}>
          {items.map((x, i) => (
            <View key={x.card.id} style={{ width: i === index ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === index ? color.orange : color.raised }} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
