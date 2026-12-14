import { useCallback, useEffect, useState } from 'react';

/** Time one period stays on screen while playing. */
export const BAR_RACE_STEP_MS = 1500;

/**
 * The position of a bar race: which frame is shown and whether it is playing. Playing steps on its
 * own and stops at the last frame; with reduced motion it never plays (the viewer steps by hand).
 */
export const useBarRace = (frameCount: number, reducedMotion: boolean) => {
  const last = Math.max(0, frameCount - 1);
  const [position, setPosition] = useState(0);
  const [wantsPlay, setWantsPlay] = useState(false);
  const index = Math.min(position, last);
  const isPlaying = wantsPlay && !reducedMotion && index < last;

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(
      () => setPosition((current) => Math.min(current + 1, last)),
      BAR_RACE_STEP_MS,
    );
    return () => clearInterval(timer);
  }, [isPlaying, last]);

  const goTo = useCallback(
    (next: number) => setPosition(Math.min(Math.max(0, next), last)),
    [last],
  );
  const togglePlay = useCallback(() => {
    if (isPlaying) {
      setWantsPlay(false);
      return;
    }
    // Playing from the end starts again from the first period.
    if (index >= last) setPosition(0);
    setWantsPlay(true);
  }, [isPlaying, index, last]);

  return {
    index,
    isPlaying,
    atStart: index === 0,
    atEnd: index >= last,
    goTo,
    togglePlay,
    previous: () => {
      setWantsPlay(false);
      goTo(index - 1);
    },
    next: () => {
      setWantsPlay(false);
      goTo(index + 1);
    },
  };
};
