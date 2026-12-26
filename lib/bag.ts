import { useMemo, useSyncExternalStore } from "react";

// The bag is saved in the customer's browser. Every page reads it from here.
const BAG_KEY = "revia-cart";
const BAG_CHANGED = "revia-bag-changed";

export type BagItem = {
  id: number;
  quantity: number;
};

function readSaved() {
  try {
    return localStorage.getItem(BAG_KEY) ?? "";
  } catch {
    return "";
  }
}

// A damaged bag is treated as empty.
function parseBag(saved: string): BagItem[] {
  try {
    const parsed = JSON.parse(saved || "[]");

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item) =>
        Number.isInteger(item?.id) &&
        item.id > 0 &&
        Number.isInteger(item?.quantity) &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(BAG_CHANGED, onChange);
  // "storage" fires when the bag changes in another browser tab.
  window.addEventListener("storage", onChange);

  return () => {
    window.removeEventListener(BAG_CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function readBag() {
  return parseBag(readSaved());
}

export function saveBag(items: BagItem[]) {
  localStorage.setItem(BAG_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(BAG_CHANGED));
}

export function clearBag() {
  localStorage.removeItem(BAG_KEY);
  window.dispatchEvent(new Event(BAG_CHANGED));
}

export function useBag() {
  const saved = useSyncExternalStore(subscribe, readSaved, () => "");

  return useMemo(() => parseBag(saved), [saved]);
}

// False while the page is still starting, when the saved bag cannot be shown.
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}
