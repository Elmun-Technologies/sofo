/** The short answer: one sentence, the cheapest legal way to watch, and when we checked. */
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { img } from "@/api/client";
import type { AppTitle } from "@/api/types";
import { checkedLabel, offerLabel } from "@/lib/format";
import { openService } from "@/lib/open";
import { EDITIONS } from "@/lib/prefs";
import { color, font, radius } from "@/theme";
import { titleHref } from "./poster";
import { Badge, Pill } from "./ui";

export function AnswerCard({ t, withPoster = false }: { t: AppTitle; withPoster?: boolean }) {
  // The title's own edition (a link may open a TR title for a US user): badges follow the answer, not the prefs.
  const code = t.edition.code === "us" ? "us" : "tr";
  const e = EDITIONS[code];
  const best = t.answer.best;
  const tone = t.answer.kind === "yes_audio" ? color.dub : t.answer.kind === "none" ? color.text3 : color.available;
  const poster = img(t.poster);
  return (
    <View style={{ backgroundColor: color.cinema, borderRadius: radius.panel, padding: 18, gap: 14, borderWidth: 1, borderColor: "rgba(255,90,31,0.28)" }}>
      <View style={{ flexDirection: "row", gap: 14 }}>
        {withPoster && poster ? (
          <Pressable onPress={() => router.push(titleHref(t))} accessibilityRole="link" accessibilityLabel={t.name}>
            <Image source={{ uri: poster }} style={{ width: 72, height: 108, borderRadius: 12 }} contentFit="cover" alt="" accessibilityLabel="" />
          </Pressable>
        ) : null}
        <View style={{ flex: 1, gap: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tone }} />
            <Text style={{ fontFamily: font.heavy, fontSize: 11.5, letterSpacing: 1, color: color.text2 }}>SHORT ANSWER</Text>
          </View>
          {withPoster ? (
            <Pressable onPress={() => router.push(titleHref(t))} accessibilityRole="link">
              <Text style={{ fontFamily: font.heavy, fontSize: 18, color: color.text }}>{t.name}</Text>
            </Pressable>
          ) : null}
          <Text style={{ fontFamily: font.semibold, fontSize: 16, lineHeight: 23, color: color.text }}>{t.answer.text}</Text>
        </View>
      </View>
      {best ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          <Badge kind="muted" label={offerLabel(best.type)} />
          {best.audio[t.edition.lang] === "confirmed_yes" ? <Badge kind="dub" label={e.lensShort} /> : null}
          {best.subtitle[t.edition.lang] === "confirmed_yes" ? <Badge kind="sub" label={code === "tr" ? "TR SUB" : "ES SUB"} /> : null}
          {best.audio[t.edition.lang] !== "confirmed_yes" && best.subtitle[t.edition.lang] !== "confirmed_yes" ? <Badge kind="muted" label="Language not confirmed" /> : null}
        </View>
      ) : null}
      {best ? <Pill kind="orange" label={`Watch on ${best.service.name} ↗`} onPress={() => openService(best.url)} accessibilityLabel={`Watch on ${best.service.name}, opens the service`} /> : null}
      <Text style={{ fontFamily: font.semibold, fontSize: 12, color: color.text3 }}>
        {checkedLabel(t.checkedAt)} · legal services only{t.sample ? " · sample data" : ""}
      </Text>
    </View>
  );
}
