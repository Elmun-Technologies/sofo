import * as WebBrowser from "expo-web-browser";
import { Linking, Platform, Share } from "react-native";

/** Leave Sofo to watch: the service’s own page (app links open the service’s app when installed). */
export async function openService(url: string) {
  if (Platform.OS === "web") {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  const ok = await Linking.openURL(url).then(
    () => true,
    () => false,
  );
  if (!ok) await WebBrowser.openBrowserAsync(url);
}

export async function openInApp(url: string) {
  if (Platform.OS === "web") window.open(url, "_blank", "noopener,noreferrer");
  else await WebBrowser.openBrowserAsync(url);
}

export async function shareLink(title: string, url: string) {
  if (Platform.OS === "web") {
    const nav = globalThis.navigator as Navigator | undefined;
    if (nav?.share) await nav.share({ title, url }).catch(() => undefined);
    else await nav?.clipboard?.writeText(url).catch(() => undefined);
    return;
  }
  await Share.share({ message: `${title} — ${url}`, url }).catch(() => undefined);
}
