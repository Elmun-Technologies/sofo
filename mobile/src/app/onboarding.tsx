/** Onboarding: welcome → country & audio → services → alerts. Four taps, nothing leaves the phone. */
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api, img } from "@/api/client";
import { EditionPicker, ServicePicker } from "@/components/edition-picker";
import { IconBell } from "@/components/icons";
import { Logo, Pill, Split } from "@/components/ui";
import { enableNotifications, notificationsSupported } from "@/lib/notify";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { useApi } from "@/lib/use-api";
import { color, font } from "@/theme";
import { useAppWidth } from "@/lib/layout";

const STEPS = 4;

function Progress({ step }: { step: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 6 }} accessibilityLabel={`Step ${step + 1} of ${STEPS}`}>
      {Array.from({ length: STEPS }, (_, i) => (
        <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= step ? color.orange : color.raised }} />
      ))}
    </View>
  );
}

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { width, height } = useAppWidth();
  const { prefs, set } = usePrefs();
  const [step, setStep] = useState(0);
  const home = useApi("onb", () => api.home(prefs.edition, []));
  const posters = [...(home.data?.trending ?? []), ...(home.data?.justDubbed ?? [])].map((c) => img(c.poster)).filter((u): u is string => !!u).slice(0, 12);
  const e = EDITIONS[prefs.edition];
  const finish = async (alerts: boolean) => {
    // Phones: "Turn on alerts" also asks the OS for notifications; "no" there still keeps the in-app inbox.
    const notify = alerts && notificationsSupported ? await enableNotifications().catch(() => false) : false;
    set({ onboarded: true, alerts, notify });
    router.replace("/");
  };

  if (step === 0) {
    const cols = 3;
    const w = Math.ceil(width / cols);
    return (
      <View style={{ flex: 1, backgroundColor: color.cinema }}>
        <View style={{ position: "absolute", inset: 0, flexDirection: "row", flexWrap: "wrap", transform: [{ rotate: "-8deg" }, { scale: 1.3 }], opacity: 0.85 }}>
          {posters.map((uri, i) => (
            <Image key={i} source={{ uri }} style={{ width: w, height: w * 1.5 }} contentFit="cover" alt="" accessibilityLabel="" />
          ))}
        </View>
        <LinearGradient colors={["rgba(6,7,8,0.2)", "rgba(6,7,8,0.75)", color.cinema]} locations={[0, 0.45, 0.75]} style={{ position: "absolute", inset: 0 }} />
        <View style={{ flex: 1, justifyContent: "flex-end", padding: 24, paddingBottom: insets.bottom + 24, gap: 18 }}>
          <Logo size={26} />
          <Split light="Every film," bold="in your language." accent size={Math.min(44, height / 18)} />
          <Text style={{ fontFamily: font.medium, fontSize: 16, lineHeight: 23, color: color.text2 }}>
            Sofo tells you where to watch any film or series legally — and whether it’s dubbed or subtitled, as the service confirms it.
          </Text>
          <Pill label="Get started" onPress={() => setStep(1)} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 120, gap: 22 }}>
        <Progress step={step} />
        {step === 1 ? (
          <>
            <Split light="Where do you" bold="watch?" size={34} />
            <Text style={{ fontFamily: font.medium, fontSize: 15, lineHeight: 22, color: color.text2 }}>Services and dubs differ by country. Pick yours — we never use your location.</Text>
            <EditionPicker />
          </>
        ) : step === 2 ? (
          <>
            <Split light="Your" bold="services" size={34} />
            <Text style={{ fontFamily: font.medium, fontSize: 15, lineHeight: 22, color: color.text2 }}>Tonight puts what’s on these first. You can change them any time.</Text>
            <ServicePicker />
          </>
        ) : (
          <>
            <View style={{ width: 72, height: 72, borderRadius: 24, backgroundColor: "rgba(255,90,31,0.14)", alignItems: "center", justifyContent: "center" }}>
              <IconBell size={34} color={color.orange} />
            </View>
            <Split light="Know when it" bold="arrives" size={34} />
            <Text style={{ fontFamily: font.medium, fontSize: 15, lineHeight: 22, color: color.text2 }}>
              Save a title and we’ll show you when it lands on a service, gets {e.lensLabel.toLowerCase()} or is about to leave. {notificationsSupported ? "They appear in the Alerts tab and, if you allow it, as a notification. This phone does the checking — your list never leaves it." : "Alerts appear in the Alerts tab; nothing is sent anywhere."}
            </Text>
          </>
        )}
      </ScrollView>
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: insets.bottom + 16, gap: 10, backgroundColor: color.page }}>
        {step < 3 ? (
          <>
            <Pill label="Continue" onPress={() => setStep(step + 1)} />
            <Pressable onPress={() => setStep(step - 1)} accessibilityRole="button" style={{ alignSelf: "center", padding: 8 }}>
              <Text style={{ fontFamily: font.bold, fontSize: 14, color: color.text3 }}>Back</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Pill label="Turn on alerts" onPress={() => void finish(true)} />
            <Pressable onPress={() => void finish(false)} accessibilityRole="button" style={{ alignSelf: "center", padding: 8 }}>
              <Text style={{ fontFamily: font.bold, fontSize: 14, color: color.text3 }}>Not now</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}
