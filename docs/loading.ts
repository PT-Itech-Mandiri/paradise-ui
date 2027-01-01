import type { LoadingName } from "../loading/names.ts";

/** How a loading screen gets into an app before React. The page "Loading" shows these. */
export const LOADING_WAYS = {
  html: {
    label: "Plain HTML",
    file: "index.html",
    about: "Paste the file first in the body. It needs no script and no other file.",
    code: `<body>
  <!-- the whole of loading-bar.html -->
  <main id="app">...</main>
  <script>
    // when the first page is there
    addEventListener("load", () => {
      document.getElementById("pd-loading").dataset.done = "";
    });
  </script>
</body>`,
  },
  vite: {
    label: "Vite",
    file: "index.html and src/main.tsx",
    about:
      "Paste the file in index.html, before the root. It shows while the script of the app loads.",
    code: `<!-- index.html -->
<body>
  <!-- the whole of components/loading-bar/loading-bar.html -->
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>

// src/main.tsx
import { loadingAt, loadingDone } from "@/lib/loading"

function Start({ children }: { children: React.ReactNode }) {
  React.useEffect(() => void loadingDone(), [])
  return children
}
loadingAt(40, "Fetching orders")
createRoot(document.getElementById("root")!).render(<Start><App /></Start>)`,
  },
  next: {
    label: "Next.js",
    file: "app/layout.tsx and components/ready.tsx",
    about:
      "The server draws the component, so it is in the first HTML. A small client part takes it away.",
    code: `// app/layout.tsx
import { LoadingBar } from "@/components/loading-bar/loading-bar"
import { Ready } from "@/components/ready"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LoadingBar PROPS />
        {children}
        <Ready />
      </body>
    </html>
  )
}

// components/ready.tsx
"use client"
import * as React from "react"
import { loadingDone } from "@/lib/loading"

export function Ready() {
  React.useEffect(() => void loadingDone(), [])
  return null
}`,
  },
} as const;
/** The same for another screen, with the places that one has. */
export function wayCode(code: string, s: LoadingName) {
  const props = [
    s.name && 'name="Your app"',
    s.logo && 'logo={<img src="/logo.svg" alt="" />}',
    s.own === "picture" && 'picture={<img src="/welcome.svg" alt="" />}',
    s.own === "steps" && 'steps={["Signing you in", "Fetching orders", "Opening the page"]}',
    s.own === "outline" && 'outline="M-80 -60H80V60H-80Z"',
  ].filter(Boolean);
  const name = s.id.replaceAll(/(?:^|-)(\w)/g, (_, c: string) => c.toUpperCase());
  return code
    .replaceAll("loading-bar", s.id)
    .replace("LoadingBar PROPS", ["LoadingBar", ...props].join(" "))
    .replaceAll("LoadingBar", name);
}
