/**
 * Tablets and large windows: the app is one centred column (APP_MAX_W) instead of stretched phone screens.
 * Screens size posters, heroes and grids from `useAppWidth()`, never from the raw window width.
 */
import { useWindowDimensions } from "react-native";

export const APP_MAX_W = 760;

export function useAppWidth(): { width: number; height: number; wide: boolean } {
  const { width, height } = useWindowDimensions();
  return { width: Math.min(width, APP_MAX_W), height, wide: width > APP_MAX_W };
}

/** Poster grid columns for a page width: 3 on phones, 4 once a column is wide enough. */
export const gridColumns = (pageWidth: number) => (pageWidth >= 600 ? 4 : 3);
