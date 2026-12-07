/** Ask sofo answer island: one sentence, the matching legal offers, the check date. */
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { img } from "@/api/client";
import type { AppAsk } from "@/api/types";
import { checkedLabel, offerLabel } from "@/lib/format";
import { openInApp, openService } from "@/lib/open";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { color, font, radius } from "@/theme";
import { titleHref } from "./poster";
import { Badge, Pill } from "./ui";

function Island({ children }: { children: React.ReactNode }) {
  return <View style={{ backgroundColor: color.cinema, borderRadius: radius.panel, padding: 18, gap: 14, borderWidth: 1, borderColor: "rgba(255,90,31,0.28)" }}>{children}</View>;
}

function Head({ poster, name, sentence, tone, onPress }: { poster: string | null; name: string; sentence: string; tone: string; onPress?: () => void }) {
  return (
    <View style={{ flexDirection: "row", gap: 14 }}>
      {poster ? (
        <Pressable onPress={onPress} disabled={!onPress} accessibilityRole="link" accessibilityLabel={name}>
          <Image source={{ uri: poster }} style={{ width: 72, height: 108, borderRadius: 12 }} contentFit="cover" alt="" accessibilityLabel="" />
        </Pressable>
      ) : null}
      <View style={{ flex: 1, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tone }} />
          <Text style={{ fontFamily: font.heavy, fontSize: 11.5, letterSpacing: 1, color: color.text2 }}>SHORT ANSWER</Text>
        </View>
        <Pressable onPress={onPress} disabled={!onPress} accessibilityRole="link">
          <Text style={{ fontFamily: font.heavy, fontSize: 18, color: color.text }}>{name}</Text>
        </Pressable>
        <Text style={{ fontFamily: font.semibold, fontSize: 16, lineHeight: 23, color: color.text }}>{sentence}</Text>
      </View>
    </View>
  );
}

export function AskAnswer({ a }: { a: AppAsk }) {
  const { prefs } = usePrefs();
  const e = EDITIONS[prefs.edition];
  const lang = a.edition.lang;
  if (a.title) {
    const t = a.title;
    return (
      <Island>
        <Head poster={img(t.card.poster)} name={t.card.name} sentence={t.sentence} tone={t.kind === "yes" ? color.available : color.text3} onPress={() => router.push(titleHref(t.card))} />
        {t.offers.slice(0, 3).map((o, i) => (
          <View key={`${o.service.slug}-${o.type}`} style={{ gap: 8 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              <Badge kind="muted" label={`${o.service.name} · ${offerLabel(o.type)}`} small />
              {o.audio.includes(lang) ? <Badge kind="dub" label={e.lensShort} small /> : null}
              {o.subtitles.includes(lang) ? <Badge kind="sub" label={prefs.edition === "tr" ? "TR SUB" : "ES SUB"} small /> : null}
            </View>
            <Pill kind={i === 0 ? "orange" : "graphite"} compact={i > 0} label={`Watch on ${o.service.name} ↗`} onPress={() => openService(o.url)} accessibilityLabel={`Watch on ${o.service.name}, opens the service`} />
          </View>
        ))}
        <Text style={{ fontFamily: font.semibold, fontSize: 12, color: color.text3 }}>
          {checkedLabel(t.checkedAt)} · legal services only{a.sample ? " · sample data" : ""}
        </Text>
      </Island>
    );
  }
  if (a.pd) {
    const p = a.pd;
    return (
      <Island>
        <Head poster={img(p.poster)} name={p.year ? `${p.name} (${p.year})` : p.name} sentence={p.sentence} tone={color.free} />
        <Pill kind="orange" label="Watch free on sofo ↗" onPress={() => openInApp(p.webUrl)} accessibilityLabel={`Watch ${p.name} free on sofo, public domain`} />
        <Text style={{ fontFamily: font.semibold, fontSize: 12, color: color.text3 }}>US public domain · Internet Archive copy</Text>
      </Island>
    );
  }
  return null;
}
