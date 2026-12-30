import {
  IconDeviceDesktop,
  IconDeviceMobile,
  IconDeviceTablet,
  IconExternalLink,
} from "@tabler/icons-react";
import * as React from "react";
import { NAMESPACE } from "@/address";
import { ITEMS } from "@/docs/items";
import { Button } from "@/registry/paradise/ui/button";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import { Command } from "../code";
import { SCREENS } from "../screens";

const WIDTH = { wide: "100%", tablet: "820px", phone: "390px" };
function Phone({ id }: { id: string }) {
  return (
    <figure className="m-0 flex flex-col items-center gap-3">
      <div className="overflow-hidden rounded-[2.6rem] border-[10px] border-[#15181e] bg-[#15181e] shadow-[0_18px_50px_rgb(30_20_60/0.28)]">
        <iframe
          title={`${SCREENS[id]?.label} on a phone`}
          src={`#/screens/${id}`}
          className="block h-[760px] w-[370px] max-w-[calc(100vw-4rem)] rounded-[2rem] border-0 bg-background"
        />
      </div>
      <figcaption className="text-sm font-semibold">{SCREENS[id]?.label}</figcaption>
    </figure>
  );
}
export default function View({ id }: { id: string }) {
  const [size, setSize] = React.useState<keyof typeof WIDTH>("wide");
  if (id === "phones")
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="On a phone" note="The same screens at 370 pixels" />
        <div className="flex flex-wrap justify-center gap-10">
          {["dashboard", "orders", "sign-in"].map((s) => (
            <Phone key={s} id={s} />
          ))}
        </div>
      </div>
    );
  return (
    <div className="flex flex-1 flex-col gap-4">
      <PageHeader title={SCREENS[id]?.label ?? ""} note={ITEMS[id]?.about}>
        <SegmentedControl
          label="Width"
          value={size}
          onValueChange={setSize}
          options={[
            { value: "wide", label: "Computer", icon: <IconDeviceDesktop />, iconOnly: true },
            { value: "tablet", label: "Tablet", icon: <IconDeviceTablet />, iconOnly: true },
            { value: "phone", label: "Phone", icon: <IconDeviceMobile />, iconOnly: true },
          ]}
        />
        <Button
          variant="outline"
          render={<a href={`#/screens/${id}`} target="_blank" rel="noreferrer" />}
          nativeButton={false}
        >
          <IconExternalLink />
          Alone
        </Button>
      </PageHeader>
      <Command run={`add ${NAMESPACE}/${id}`} />
      <iframe
        title={`${SCREENS[id]?.label}, live`}
        src={`#/screens/${id}`}
        style={{ width: WIDTH[size] }}
        className="mx-auto min-h-[720px] max-w-full flex-1 rounded-[min(var(--r-box),16px)] border border-edge bg-background"
      />
    </div>
  );
}
