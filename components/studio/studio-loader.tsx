"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { StudioView } from "./studio-view";
import { business } from "@/lib/content";

function LoadFailure() {
  return <div className="panel p-4">
    <p role="alert">The tool didn't load. Reload the page, or call <a className="underline" href={business.phoneHref}>{business.phoneDisplay}</a>.</p>
    <button type="button" className="btn btn-secondary btn-sm mt-2" onClick={() => window.location.reload()}>Reload</button>
  </div>
}

const LazyStudio = dynamic(() => import("./studio").catch(() => LoadFailure), {
  ssr: false,
  loading: () => <StudioView />,
});

export default function StudioLoader() {
  const section = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!section.current) return;
    if (typeof IntersectionObserver !== "function") {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          setNear(true);
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={section}>
    <noscript><p>Enable JavaScript to use the 3D studio, or call <a className="underline" href={business.phoneHref}>{business.phoneDisplay}</a>.</p></noscript>
    {near ? <LazyStudio /> : <StudioView />}
  </div>;
}
