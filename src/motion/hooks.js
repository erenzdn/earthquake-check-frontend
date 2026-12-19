import { useEffect, useRef, useState } from "react";
import { createStreet, prefersStill } from "./street";

// Aynı zemini paylaşan binalar için ortak sarsıntı.
export function useStreet() {
  const [street] = useState(createStreet);
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    const unsubscribe = street.onState(setShaking);
    return () => {
      unsubscribe();
    };
  }, [street]);

  return [street, shaking];
}

export const canPlayOnView = () => typeof IntersectionObserver === "function" && !prefersStill();

// Öğe ilk kez görüş alanına girince bir defa çalışır.
export function useFirstView(ref, onView, { ready = true, threshold = 0.45 } = {}) {
  const callback = useRef(onView);
  callback.current = onView;

  useEffect(() => {
    if (!ready || !ref.current || !canPlayOnView()) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        callback.current();
      },
      { threshold }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, ready, threshold]);
}
