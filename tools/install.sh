#!/usr/bin/env bash
# install.sh <fresh|own> <style> <block>: a throwaway project that installs from the registry with shadcn's own command,
# checks its types, builds and takes its picture. `fresh` starts from zero, `own` has shadcn with a theme and a button of
# its own, which must stay as they are. Run it on a build machine.
set -euo pipefail
how=$1 style=${2:-lobby} block=${3:-dashboard}
UI=$(cd "$(dirname "$0")/.." && pwd) PORT=4488
export PARADISE_UI=http://127.0.0.1:$PORT PARADISE_OUT=$UI/dist-try/r PARADISE_DIST=dist-try CI=1
work=$(mktemp -d /tmp/paradise-try-XXXX)
cd "$UI"
node tools/registry.ts >/dev/null 2>&1
node tools/registry.ts check
node tools/serve.mjs $PORT & server=$!
trap 'kill $server 2>/dev/null' EXIT
sleep 1
say() { printf '\n$ %s\n' "$*"; }
shadcn() { say "shadcn $*"; pnpm dlx shadcn@latest "$@" </dev/null 2>&1 | sed 's/\x1b\[[0-9;?]*[a-zA-Z]//g' | grep -vE '^\s*$|Progress|^Packages|^\+' | tail -${TAIL:-14}; }
cd "$work"
if [ "$how" = fresh ]; then
  shadcn init "$PARADISE_UI/r/start-$style.json" --template vite --name my-app --yes
else
  shadcn init --template vite --base base --preset nova --name my-app --yes
fi
cd my-app
parts="@paradise/button @paradise/select @paradise/dialog @paradise/data-table @paradise/date-picker @paradise/toast"
if [ "$how" = fresh ]; then
  grep -A3 '"registries"' components.json; grep -E '"(style|iconLibrary)"' components.json
  shadcn add $parts --yes --overwrite
else
  # A theme of its own: green, with round corners.
  css=$(grep -oE '"css": "[^"]+"' components.json | cut -d'"' -f4)
  sed -i -E '0,/--primary: [^;]+;/s//--primary: #0a7d38;/; 0,/--radius: [^;]+;/s//--radius: 1.25rem;/' "$css"
  ls src/components/ui/button.tsx
  cp "$css" ../before.css; cp src/components/ui/button.tsx ../button.tsx
  shadcn registry add "@paradise=$PARADISE_UI/r/{name}.json"
  # Without --overwrite: what is there stays.
  yes n | pnpm dlx shadcn@latest add ${parts/@paradise\/button /} 2>&1 | sed 's/\x1b\[[0-9;?]*[a-zA-Z]//g' | grep -vE '^\s*$|Progress' | tail -14 || true
  cmp ../button.tsx src/components/ui/button.tsx && echo "OWN button.tsx is untouched"
  node -e '
    const read = (f) => new Map([...require("fs").readFileSync(f, "utf8").matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)].map((m, i) => [m[1] + "#" + i, m[2]]));
    const names = (f) => { const all = new Map(); for (const [k, v] of read(f)) { const n = k.split("#")[0]; all.set(n, [...(all.get(n) ?? []), v]); } return all; };
    const [a, b] = [names("../before.css"), names(process.argv[1])];
    const lost = [...a].filter(([k, v]) => JSON.stringify(b.get(k)) !== JSON.stringify(v));
    console.log(lost.length ? "CHANGED " + JSON.stringify(lost) : `OWN theme is untouched: ${a.size} names before, ${b.size} after`);
    process.exit(lost.length ? 1 : 0)' "$css"
fi
if [ "$how" = fresh ]; then
  TAIL=8 shadcn add "@paradise/$block" --yes --overwrite
else
  yes n | pnpm dlx shadcn@latest add "@paradise/$block" 2>&1 | tail -4 || true
  cmp ../button.tsx src/components/ui/button.tsx && echo "OWN button.tsx is still untouched"
fi
css=$(grep -oE '"css": "[^"]+"' components.json | cut -d'"' -f4)
say "the values that count"; grep -nE -- '--(w-label|r-box|primary|font-heading|font-sans|radius):' "$css"
name=$(grep -oE 'export function [A-Z]\w+' "src/components/$block/$block.tsx" | head -1 | awk '{print $3}')
cat > src/try.tsx <<X
import * as React from "react"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import { DatePicker } from "@/components/ui/date-picker"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { SelectField } from "@/components/ui/select"
import { toast, Toaster } from "@/components/ui/toast"

const ROWS = Array.from({ length: 23 }, (_, i) => ({ id: "SO-" + (1042 - i), tons: ((i * 37) % 90) / 10 }))
export function Try() {
  const [day, setDay] = React.useState<Date | undefined>(new Date(2027, 0, 14))
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-10">
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => toast.add({ title: "It works", type: "success" })}>Try it</Button>
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
          <DialogContent>
            <DialogHeader className="pb-6">
              <DialogTitle>From the registry</DialogTitle>
              <DialogDescription>Installed with one command.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
        <SelectField aria-label="Size" className="w-40" defaultValue="4" options={[{ value: "4", label: "4 in" }, { value: "6", label: "6 in" }]} />
        <DatePicker aria-label="Day" className="w-44" value={day} onValueChange={setDay} />
      </div>
      <DataTable
        label="Orders"
        rows={ROWS}
        rowId={(r) => r.id}
        size={5}
        columns={[
          { id: "id", head: "Order", cell: (r) => r.id, sort: (r) => r.id },
          { id: "tons", head: "Tons", cell: (r) => r.tons.toFixed(1), sort: (r) => r.tons, align: "end" },
        ]}
      />
      <Toaster />
    </main>
  )
}
X
cat > src/App.tsx <<X
import { $name } from "@/components/$block/$block"
import { Try } from "./try"

export function App() {
  return location.hash === "#try" ? <Try /> : <$name />
}
export default App
X
say tsc and build
node_modules/.bin/tsc -b && echo "types hold"
node_modules/.bin/vite build --base ./ 2>&1 | grep -E "built|rror"
node "$UI/tools/picture.mjs" "$PWD/dist" "$UI/../out/ui/try-$how-$style"
find src -name '*.ts*' | wc -l | sed 's/$/ source files in the project/'
rm -rf "$work"
