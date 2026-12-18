import { useSyncExternalStore } from "react";

const noSubscription = () => () => {};
const platformShortcut = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K");

export const useShortcutLabel = () => useSyncExternalStore(noSubscription, platformShortcut, () => "⌘K");
