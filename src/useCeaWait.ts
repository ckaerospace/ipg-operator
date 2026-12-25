import { useEffect, useState } from "react";
import { watchCeaHealth } from "./api";

export function useCeaWait(active: boolean): { elapsedS: number; healthOk: boolean } {
  const [elapsedS, setElapsedS] = useState(0);
  const [healthOk, setHealthOk] = useState(false);

  useEffect(() => {
    if (!active) {
      setElapsedS(0);
      setHealthOk(false);
      return;
    }
    const started = Date.now();
    setElapsedS(0);
    setHealthOk(false);
    const tick = window.setInterval(() => {
      setElapsedS(Math.floor((Date.now() - started) / 1000));
    }, 250);
    const ac = new AbortController();
    void watchCeaHealth(ac.signal, () => setHealthOk(true));
    return () => {
      window.clearInterval(tick);
      ac.abort();
    };
  }, [active]);

  return { elapsedS, healthOk };
}
