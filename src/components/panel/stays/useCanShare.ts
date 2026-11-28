"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * True on phones and tablets that have the system share sheet, where "Compartir" sends
 * the message straight to WhatsApp or the Airbnb app. On computers copying works better
 * (the Airbnb and Booking chats are open in the browser). False while server rendering.
 */
export function useCanShare(): boolean {
  return useSyncExternalStore(
    subscribe,
    () =>
      typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches,
    () => false,
  );
}
