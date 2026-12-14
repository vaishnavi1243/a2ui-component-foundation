import { useCallback, useEffect, useState } from 'react';
import { FLOURISH_LOAD_TIMEOUT_MS } from './flourishEmbed';

/** Where a Flourish frame is. */
export enum FlourishStatus {
  Loading = 'loading',
  Loaded = 'loaded',
  Unavailable = 'unavailable',
}

/**
 * The load state of an embedded frame. A frame that never reports it loaded within the timeout is
 * `Unavailable`, because an iframe gives no error event for a blocked or failed document. The timer is
 * cleared when the frame loads, the address changes or the chart goes away.
 */
export const useFlourishFrame = (src: string | null) => {
  const [loaded, setLoaded] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState<string | null>(null);

  useEffect(() => {
    if (src === null) return undefined;
    const timer = setTimeout(() => setTimedOut(src), FLOURISH_LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [src]);

  const onLoad = useCallback(() => setLoaded(src), [src]);
  const status =
    src !== null && loaded === src
      ? FlourishStatus.Loaded
      : src !== null && timedOut === src
        ? FlourishStatus.Unavailable
        : FlourishStatus.Loading;
  return { status, onLoad };
};
