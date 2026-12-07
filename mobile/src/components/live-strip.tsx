/** Live strip: real availability changes only (the site’s Live ticker rule: fewer than 3 → hidden). Pauses on touch. */
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Animated, Easing, Pressable, ScrollView, Text, View } from "react-native";
import type { AppChange } from "@/api/types";
import { ago, changeWords } from "@/lib/format";
import { useReducedMotion } from "@/lib/motion";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { color, font, radius } from "@/theme";
import { titleHref } from "./poster";

const DOT: Record<string, string> = { added: color.available, audio_added: color.dub, subtitle_added: color.text2, leaving_announced: color.leaving, removed: color.text3 };

export function LiveStrip({ items }: { items: AppChange[] }) {
  const { prefs } = usePrefs();
  const lens = EDITIONS[prefs.edition].lensLabel;
  const reduced = useReducedMotion();
  const x = useState(() => new Animated.Value(0))[0];
  const [width, setWidth] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduced || paused || width === 0) return;
    const anim = Animated.loop(Animated.timing(x, { toValue: -width / 2, duration: (width / 2) * 28, easing: Easing.linear, useNativeDriver: true }));
    x.setValue(0);
    anim.start();
    return () => anim.stop();
  }, [reduced, paused, width, x]);

  if (items.length < 3) return null;
  const chips = (key: string) =>
    items.map((it, i) => (
      <Pressable key={`${key}${i}`} onPress={() => router.push(titleHref(it))} accessibilityRole="link" style={{ flexDirection: "row", alignItems: "center", gap: 8, height: 36, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: color.panel, borderWidth: 1, borderColor: color.line }}>
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: DOT[it.kind] ?? color.text3 }} />
        <Text style={{ fontFamily: font.heavy, fontSize: 12.5, color: color.text }} numberOfLines={1}>
          {it.name}
        </Text>
        <Text style={{ fontFamily: font.medium, fontSize: 12, color: color.text2 }} numberOfLines={1}>
          {changeWords(it.kind, it.service, lens)} · {ago(it.at)}
        </Text>
      </Pressable>
    ));

  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color.orange }} />
        <Text style={{ fontFamily: font.heavy, fontSize: 11.5, letterSpacing: 1, color: color.accentText }}>LIVE CHANGES</Text>
      </View>
      {reduced ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
          {chips("a")}
        </ScrollView>
      ) : (
        <View style={{ overflow: "hidden" }} onTouchStart={() => setPaused(true)} onTouchEnd={() => setPaused(false)} onTouchCancel={() => setPaused(false)}>
          <Animated.View style={{ flexDirection: "row", gap: 8, paddingLeft: 20, transform: [{ translateX: x }] }} onLayout={(ev) => setWidth(ev.nativeEvent.layout.width)}>
            {chips("a")}
            {chips("b")}
          </Animated.View>
        </View>
      )}
    </View>
  );
}
