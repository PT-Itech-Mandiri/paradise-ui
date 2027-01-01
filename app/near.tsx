import * as React from "react";

/** Draws its children once they are nearly in sight, and holds their place until then. */
export function Near({ children, height = 320 }: { children: React.ReactNode; height?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [near, setNear] = React.useState(typeof IntersectionObserver === "undefined");
  React.useEffect(() => {
    if (near || !ref.current) return;
    const o = new IntersectionObserver(
      (seen) => seen.some((s) => s.isIntersecting) && setNear(true),
      { rootMargin: "500px 0px" },
    );
    o.observe(ref.current);
    return () => o.disconnect();
  }, [near]);
  return near ? children : <div ref={ref} data-near="" className="w-full" style={{ height }} />;
}
