/** Share: the 9:16 card as an image (Stories, chats) or just the link. The card is captured on the phone. */
import * as Sharing from "expo-sharing";
import { useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Platform, ScrollView, Text, View, type HostInstance } from "react-native";
import { captureRef } from "react-native-view-shot";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/api/client";
import { ShareCard } from "@/components/share-card";
import { StackHeader } from "@/components/stack-header";
import { ErrorState, Loading, OfflineNote, Pill } from "@/components/ui";
import { shareLink } from "@/lib/open";
import { linkEdition } from "@/lib/links";
import { EDITIONS, usePrefs } from "@/lib/prefs";
import { useApi } from "@/lib/use-api";
import { color, font } from "@/theme";
import { useAppWidth } from "@/lib/layout";

/** Web: hand the PNG to the share sheet when the browser can take files, else download it. */
async function shareOnWeb(dataUri: string, name: string, url: string) {
  const blob = await (await fetch(dataUri)).blob();
  const file = new File([blob], `${name}.png`, { type: "image/png" });
  const nav = globalThis.navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    await nav.share({ files: [file], title: name, url }).catch(() => undefined);
    return "shared";
  }
  const a = document.createElement("a");
  a.href = dataUri;
  a.download = file.name;
  a.click();
  return "downloaded";
}

export default function ShareScreen() {
  const { type, slug, edition } = useLocalSearchParams<{ type: string; slug: string; edition?: string }>();
  const insets = useSafeAreaInsets();
  const { width, height } = useAppWidth();
  const { prefs } = usePrefs();
  const ed = linkEdition(edition) ?? prefs.edition;
  const e = EDITIONS[ed];
  // Same key as the title screen: the card opens from the copy already on the phone.
  const q = useApi(`${ed}/${type}/${slug}`, () => api.title(ed, type ?? "", slug ?? ""));
  const card = useRef<HostInstance>(null);
  const [state, setState] = useState<"idle" | "working" | "shared" | "downloaded" | "failed">("idle");
  const t = q.data;

  // Fit the card between the header and the buttons, never wider than 340.
  const cardW = Math.round(Math.min(width - 64, 340, ((height - insets.top - insets.bottom - 330) * 9) / 16));

  const shareImage = async () => {
    if (!t || !card.current) return;
    setState("working");
    try {
      const web = Platform.OS === "web";
      const uri = await captureRef(card, { format: "png", quality: 1, width: 1080, height: 1920, result: web ? "data-uri" : "tmpfile" });
      if (web) setState(await shareOnWeb(uri, t.slug, t.webUrl));
      else if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: "image/png", UTI: "public.png", dialogTitle: `Share ${t.name}` });
        setState("shared");
      } else setState("failed");
    } catch {
      setState("failed");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <StackHeader light="Share" bold="the card" />
      {!t && q.loading ? (
        <Loading />
      ) : !t ? (
        <ErrorState offline={q.error?.status === 0} onRetry={q.reload} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32, alignItems: "center", gap: 18 }}>
          <OfflineNote savedAt={q.savedAt} />
          <View style={{ shadowColor: color.orange, shadowOpacity: 0.25, shadowRadius: 30, shadowOffset: { width: 0, height: 10 } }}>
            {/* Rounded only on screen: the shared image keeps square corners. */}
            <View style={{ borderRadius: 18, overflow: "hidden" }}>
              <ShareCard ref={card} t={t} lens={e} width={cardW} />
            </View>
          </View>
          <View style={{ width: cardW + 24, gap: 10 }}>
            <Pill kind="orange" label={state === "working" ? "Preparing…" : "Share image"} onPress={state === "working" ? undefined : shareImage} accessibilityLabel={`Share image of the ${t.name} card`} />
            <Pill kind="graphite" label="Share link" onPress={() => shareLink(t.name, t.webUrl)} accessibilityLabel={`Share link to ${t.name}`} />
            <Text accessibilityLiveRegion="polite" style={{ fontFamily: font.medium, fontSize: 12.5, lineHeight: 18, color: state === "failed" ? color.leaving : color.text3, textAlign: "center" }}>
              {state === "failed"
                ? "Couldn’t make the image on this device. Share the link instead."
                : state === "downloaded"
                  ? "Saved as an image. Add it to your story and paste the link as a sticker."
                  : "For Stories: share the image, then add the link as a sticker. The card shows what Sofo checked; nothing else."}
            </Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
}
