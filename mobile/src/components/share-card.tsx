/**
 * The 9:16 share card (Stories): key art, the title, the cheapest legal way to watch, the edition-language
 * dub only when the service lists it, and when Sofo checked. Logo and text stay out of the top and bottom
 * ~13 % (Instagram safe zone, CLAUDE.md "Trailer & share policy"). Everything on it comes from the API answer.
 */
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import type { Ref } from "react";
import { Text, View, type HostInstance } from "react-native";
import { img } from "@/api/client";
import type { AppTitle } from "@/api/types";
import { checkedLabel, offerLabel, shareHost } from "@/lib/format";
import { color, font } from "@/theme";

const BASE_W = 360;

export type ShareCardLens = { lensShort: string; lensLabel: string };


export function ShareCard({ t, lens, width, ref }: { t: AppTitle; lens: ShareCardLens; width: number; ref?: Ref<HostInstance> }) {
  const s = width / BASE_W;
  const h = Math.round((width * 16) / 9);
  const safe = Math.round(h * 0.13);
  const best = t.answer.best;
  const lang = t.edition.lang;
  const dub = !!best && best.audio[lang] === "confirmed_yes";
  const sub = !!best && best.subtitle[lang] === "confirmed_yes";
  const art = img(t.poster) ?? img(t.backdrop);
  const facts = [t.year, t.type === "tv" ? "Series" : "Film", t.genres[0]].filter(Boolean).join(" · ");

  return (
    <View ref={ref} collapsable={false} style={{ width, height: h, backgroundColor: color.cinema, overflow: "hidden" }}>
      {art ? <Image source={{ uri: art }} style={{ position: "absolute", width, height: h }} contentFit="cover" alt="" accessibilityLabel="" /> : null}
      <LinearGradient colors={["rgba(6,7,8,0.55)", "rgba(6,7,8,0.05)", "rgba(6,7,8,0.82)", "rgba(6,7,8,0.97)"]} locations={[0, 0.28, 0.6, 1]} style={{ position: "absolute", inset: 0 }} />

      <View style={{ position: "absolute", top: safe, left: 24 * s, right: 24 * s, flexDirection: "row", alignItems: "center", gap: 8 * s }}>
        <View style={{ width: 30 * s, height: 30 * s, borderRadius: 8 * s, backgroundColor: color.orange, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontFamily: font.logo, fontSize: 20 * s, lineHeight: 24 * s, color: "#FFFFFF" }}>s</Text>
        </View>
        <Text style={{ fontFamily: font.logo, fontSize: 22 * s, color: "#FFFFFF" }}>sofo</Text>
        {t.sample ? (
          <Text style={{ marginLeft: "auto", fontFamily: font.heavy, fontSize: 10 * s, color: color.leaving, letterSpacing: 0.6 }}>SAMPLE DATA</Text>
        ) : null}
      </View>

      <View style={{ position: "absolute", left: 24 * s, right: 24 * s, bottom: safe, gap: 10 * s }}>
        {dub || sub ? (
          <View style={{ flexDirection: "row", gap: 6 * s }}>
            {dub ? <Chip s={s} bg={color.dub} fg="#0A0B0D" label={lens.lensShort} /> : null}
            {sub ? <Chip s={s} bg="rgba(255,255,255,0.16)" fg="#FFFFFF" label={lens.lensShort.replace(/DUB|AUDIO/, "SUB")} /> : null}
          </View>
        ) : null}
        <Text numberOfLines={3} style={{ fontFamily: font.heavy, fontSize: 34 * s, lineHeight: 38 * s, letterSpacing: -0.8 * s, color: "#FFFFFF" }}>
          {t.name}
        </Text>
        {facts ? <Text style={{ fontFamily: font.semibold, fontSize: 13 * s, color: color.text2 }}>{facts}</Text> : null}

        {best ? (
          <View style={{ marginTop: 6 * s, padding: 14 * s, borderRadius: 16 * s, backgroundColor: "rgba(255,90,31,0.16)", borderWidth: 1, borderColor: "rgba(255,90,31,0.55)", gap: 4 * s }}>
            <Text style={{ fontFamily: font.heavy, fontSize: 19 * s, color: "#FFFFFF" }}>
              {dub ? `${lens.lensLabel} on ${best.service.name}` : `On ${best.service.name}`}
            </Text>
            <Text style={{ fontFamily: font.semibold, fontSize: 12.5 * s, color: color.text2 }}>
              {offerLabel(best.type)}
              {dub ? "" : ` · ${lens.lensLabel} not confirmed by the service`}
            </Text>
          </View>
        ) : (
          <Text style={{ marginTop: 6 * s, fontFamily: font.semibold, fontSize: 14 * s, lineHeight: 20 * s, color: "#FFFFFF" }}>{t.answer.text}</Text>
        )}

        <Text style={{ fontFamily: font.semibold, fontSize: 11 * s, color: color.text3 }}>
          {checkedLabel(t.checkedAt)} · legal services only · {shareHost(t.webUrl)}
        </Text>
      </View>
    </View>
  );
}

function Chip({ s, bg, fg, label }: { s: number; bg: string; fg: string; label: string }) {
  return (
    <View style={{ height: 24 * s, paddingHorizontal: 10 * s, borderRadius: 999, backgroundColor: bg, justifyContent: "center" }}>
      <Text style={{ fontFamily: font.heavy, fontSize: 11 * s, letterSpacing: 0.5, color: fg }}>{label}</Text>
    </View>
  );
}
