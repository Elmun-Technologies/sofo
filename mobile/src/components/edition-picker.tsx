/** Country & audio + services: shared by onboarding and Settings. */
import { Pressable, ScrollView, Text, View } from "react-native";
import { api } from "@/api/client";
import { EDITIONS, usePrefs, type EditionCode } from "@/lib/prefs";
import { useApi } from "@/lib/use-api";
import { color, font, radius } from "@/theme";
import { IconCheck } from "./icons";
import { ServiceMark } from "./ui";

export function EditionPicker() {
  const { prefs, set } = usePrefs();
  return (
    <View style={{ gap: 10 }}>
      {(Object.keys(EDITIONS) as EditionCode[]).map((code) => {
        const e = EDITIONS[code];
        const on = prefs.edition === code;
        return (
          <Pressable
            key={code}
            onPress={() => set({ edition: code, services: on ? prefs.services : [] })}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: radius.row, backgroundColor: on ? "rgba(255,90,31,0.1)" : color.panel, borderWidth: 1, borderColor: on ? color.orange : color.line }}
          >
            <Text style={{ fontSize: 28 }}>{e.flag}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: font.heavy, fontSize: 16, color: color.text }}>{e.name}</Text>
              <Text style={{ fontFamily: font.semibold, fontSize: 13, color: color.text2 }}>Audio lens: {e.lensLabel}</Text>
            </View>
            {on ? <IconCheck color={color.orange} /> : null}
          </Pressable>
        );
      })}
      <Text style={{ fontFamily: font.medium, fontSize: 12.5, lineHeight: 18, color: color.text3 }}>More countries come as we check their services. We never use your location.</Text>
    </View>
  );
}

export function ServicePicker() {
  const { prefs, set } = usePrefs();
  // Services that actually have checked titles in this country; the built-in list only when offline.
  const live = useApi(`svc:${prefs.edition}`, () => api.browse(prefs.edition, {}, 1));
  const services = live.data?.services.length ? live.data.services : EDITIONS[prefs.edition].services.map((s) => ({ ...s, logo: null }));
  const toggle = (slug: string) => set({ services: prefs.services.includes(slug) ? prefs.services.filter((s) => s !== slug) : [...prefs.services, slug] });
  return (
    <ScrollView contentContainerStyle={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }} scrollEnabled={false}>
      {services.map((s) => {
        const on = prefs.services.includes(s.slug);
        return (
          <Pressable
            key={s.slug}
            onPress={() => toggle(s.slug)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            style={{ width: "47.5%", flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: radius.row, backgroundColor: on ? color.text : color.panel, borderWidth: 1, borderColor: on ? color.text : color.line }}
          >
            <ServiceMark service={s} size={34} />
            <Text style={{ flex: 1, fontFamily: font.heavy, fontSize: 14, color: on ? color.page : color.text }} numberOfLines={1}>
              {s.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
