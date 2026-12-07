/** Web build: no background checks or phone notifications; alerts stay in the Alerts tab. Same API as notify.ts. */
export async function checkAlertsNow(): Promise<"off"> {
  return "off";
}
export async function enableNotifications(): Promise<boolean> {
  return false;
}
export async function disableNotifications(): Promise<void> {}
export async function clearNotifyState(): Promise<void> {}
export async function refreshWidget(): Promise<"off"> {
  return "off";
}
export async function ensureBackgroundRefresh(): Promise<void> {}
export const notificationsSupported = false;
export function tappedUrl(_r: unknown): string | null {
  return null;
}
export function useLastNotificationResponse(): null {
  return null;
}
