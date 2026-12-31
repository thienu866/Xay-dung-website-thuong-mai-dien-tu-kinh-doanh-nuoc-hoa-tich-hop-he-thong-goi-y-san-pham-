import { useCallback, useEffect, useRef, useState } from "react";

export function useActionLock(cooldownMs = 1500) {
  const [locked, setLocked] = useState(false);
  const [wakingServer, setWakingServer] = useState(false);
  const inFlightRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const run = useCallback(
    async (fn, { wakeDelayMs = 4000 } = {}) => {
      if (inFlightRef.current || locked) return null;

      inFlightRef.current = true;
      setLocked(true);

      const wakeTimer = setTimeout(() => {
        setWakingServer(true);
      }, wakeDelayMs);

      try {
        return await fn();
      } finally {
        clearTimeout(wakeTimer);
        setWakingServer(false);
        inFlightRef.current = false;

        timerRef.current = setTimeout(() => {
          setLocked(false);
        }, cooldownMs);
      }
    },
    [cooldownMs, locked]
  );

  return { run, locked, wakingServer, setWakingServer };
}