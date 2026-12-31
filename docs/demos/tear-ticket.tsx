import { TearTicket } from "@/registry/paradise/ui/tear-ticket";

export default function Demo() {
  return (
    <TearTicket
      action="Send for picking"
      hint="Pull down, or click"
      resetAfter={2600}
      onTear={() => {}}
    >
      <p className="text-sm font-extrabold">Pick list PL-0318</p>
      <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 pb-7 text-sm tabular-nums">
        <dt>Hex bolt M12</dt>
        <dd>240</dd>
        <dt>Gasket DN 50</dt>
        <dd>16</dd>
        <dt>Flange DN 50</dt>
        <dd>8</dd>
      </dl>
    </TearTicket>
  );
}
