/**
 * Phone notifications for alerts, worked out on the phone (native; the web build uses notify.web.ts).
 * A background task (OS-scheduled, at least every 12 h) asks `list?ids=` for the saved titles — the same
 * request the Alerts inbox makes — and turns new changes into local notifications (`notify-plan.ts`).
 * No push token, no server-side list: the saved ids are never stored by Sofo.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as BackgroundTask from "expo-background-task";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import * as TaskManager from "expo-task-manager";
import { Platform } from "react-native";
import { api } from "@/api/client";
import { notificationPath, notificationText, parseNotifyState, planNotifications } from "@/lib/notify-plan";
import { EDITIONS, parsePrefs, PREFS_KEY } from "@/lib/prefs";
import { widgetFromHome, widgetLens } from "@/lib/widget-data";
import { updateTonightWidget } from "@/widgets/tonight";

const TASK = "sofo-alerts-check";
const STATE_KEY = "sofo.notify.v1";
const CHANNEL = "alerts";

// Shown while the app is open too (a check can finish in the foreground).
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

/** One check. The first one after turning notifications on only records a baseline (notify-plan). */
export async function checkAlertsNow(): Promise<"sent" | "none" | "off" | "failed"> {
  try {
    const prefs = parsePrefs(await AsyncStorage.getItem(PREFS_KEY));
    if (!prefs.onboarded || !prefs.alerts || !prefs.notify || prefs.saved.length === 0) return "off";
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) return "off";
    const list = await api.list(prefs.edition, prefs.saved);
    const state = parseNotifyState(await AsyncStorage.getItem(STATE_KEY));
    const plan = planNotifications(list.events, state, { now: new Date(), seenAt: prefs.alertsSeenAt });
    const lens = EDITIONS[prefs.edition].lensLabel;
    for (const e of plan.send) {
      const { title, body } = notificationText(e, lens);
      await Notifications.scheduleNotificationAsync({
        content: { title, body, data: { url: `${notificationPath(e)}?edition=${prefs.edition}` } },
        trigger: Platform.OS === "android" ? { channelId: CHANNEL } : null,
      });
    }
    await AsyncStorage.setItem(STATE_KEY, JSON.stringify(plan.state));
    return plan.send.length ? "sent" : "none";
  } catch {
    return "failed";
  }
}

/** Home-screen widget: a fresh Tonight answer (no saved ids are sent), so the widget stays current without opening the app. */
export async function refreshWidget(): Promise<"updated" | "off" | "failed"> {
  try {
    const prefs = parsePrefs(await AsyncStorage.getItem(PREFS_KEY));
    if (!prefs.onboarded) return "off";
    const home = await api.home(prefs.edition, prefs.services);
    updateTonightWidget(widgetFromHome(home, { services: prefs.services, lens: widgetLens(prefs.edition, EDITIONS[prefs.edition]), now: new Date() }));
    return "updated";
  } catch {
    return "failed";
  }
}

TaskManager.defineTask(TASK, async () => {
  const [alerts, widget] = await Promise.all([checkAlertsNow(), refreshWidget()]);
  return alerts === "failed" && widget === "failed" ? BackgroundTask.BackgroundTaskResult.Failed : BackgroundTask.BackgroundTaskResult.Success;
});

/** The OS-scheduled check (≈ 12 h) also refreshes the widget, so it runs once the app has drawn one — alerts stay gated by prefs.notify. */
export async function ensureBackgroundRefresh(): Promise<void> {
  try {
    if (!(await TaskManager.isTaskRegisteredAsync(TASK))) await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 12 * 60 });
  } catch {
    // Background tasks unavailable (Expo Go, restricted by the OS) — the widget updates when the app opens.
  }
}

/** Ask the OS (once) and start the background check. Returns false when the user said no. */
export async function enableNotifications(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL, { name: "Alerts on saved titles", importance: AndroidImportance.DEFAULT });
  }
  let perm = await Notifications.getPermissionsAsync();
  if (!perm.granted && perm.canAskAgain) perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return false;
  if (!(await TaskManager.isTaskRegisteredAsync(TASK))) await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 12 * 60 });
  return true;
}

export async function disableNotifications(): Promise<void> {
  if (await TaskManager.isTaskRegisteredAsync(TASK)) await BackgroundTask.unregisterTaskAsync(TASK);
}

/** Forget what was announced (Reset app): the next check starts a new baseline. */
export async function clearNotifyState(): Promise<void> {
  await AsyncStorage.removeItem(STATE_KEY);
}

export const notificationsSupported = true;

/** The route a tapped notification asks for, if any. */
export function tappedUrl(r: Notifications.NotificationResponse | null | undefined): string | null {
  const url = r?.notification.request.content.data?.url;
  return typeof url === "string" && url.startsWith("/title/") ? url : null;
}

export const useLastNotificationResponse = Notifications.useLastNotificationResponse;
