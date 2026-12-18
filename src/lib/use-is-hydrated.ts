import * as React from "react";

const emptySubscribe = () => () => {};

/**
 * Returns false during SSR and initial hydration pass, then true on client.
 * Prevents pre-hydration form submits without triggering setState-in-effect.
 */
export function useIsHydrated(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
