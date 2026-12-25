import { useSyncExternalStore } from "react";

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

/** Tela aberta na página única. */
export const useScreen = () =>
  useSyncExternalStore(subscribe, () => window.location.hash.slice(1) || "/", () => "/");
