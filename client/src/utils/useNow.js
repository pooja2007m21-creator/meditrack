// Custom hook: returns the current time and refreshes it every minute,
// so reminder labels stay up to date without reloading the page.
import { useEffect, useState } from "react";

function useNow(intervalMs = 60000) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, intervalMs);

    // Browsers slow down timers in background tabs, so refresh when the tab becomes visible again.
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [intervalMs]);

  return now;
}

export default useNow;
