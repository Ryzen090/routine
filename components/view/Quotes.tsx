"use client";

import React from "react";
import { motivationalQuotes } from "@/data";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Quotes({ className = "" }: { className?: string }) {
  const [displayed, setDisplayed] = React.useState("");
  const ref = React.useRef(motivationalQuotes[0]);

  React.useEffect(() => {
    let isMounted = true;

    const typeText = async (text: string) => {
      for (let i = 0; i <= text.length; i++) {
        if (!isMounted) return;
        setDisplayed(text.slice(0, i));
        await sleep(30);
      }
    };

    const run = async () => {
      while (isMounted) {
        const quote = ref.current.text;
        setDisplayed("");
        await typeText(quote);
        await sleep(2000);

        ref.current =
          motivationalQuotes[
            Math.floor(Math.random() * motivationalQuotes.length)
          ];
      }
    };

    run();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <blockquote
      className={`text-xs sm:text-sm font-semibold uppercase tracking-widest ${className}`}
    >
      {displayed}
      <span className="animate-pulse ml-1 text-[#50D5A2]">|</span>
    </blockquote>
  );
}
