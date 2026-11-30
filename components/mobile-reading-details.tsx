"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

export function MobileReadingDetails({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useLayoutEffect(() => {
    const details = ref.current!;
    const phone = matchMedia("(max-width: 700px)");
    let expandedOnPhone = false;
    function sync() {
      details.open = !phone.matches || expandedOnPhone;
    }
    function remember() {
      if (phone.matches) expandedOnPhone = details.open;
    }
    sync();
    details.addEventListener("toggle", remember);
    phone.addEventListener("change", sync);
    return () => {
      details.removeEventListener("toggle", remember);
      phone.removeEventListener("change", sync);
    };
  }, []);

  return (
    <details className="mobile-reading" open ref={ref}>
      <summary>{label}</summary>
      {children}
    </details>
  );
}
