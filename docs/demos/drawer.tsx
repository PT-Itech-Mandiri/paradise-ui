import { Button } from "@/registry/paradise/ui/button";
import { DescriptionList } from "@/registry/paradise/ui/description-list";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/paradise/ui/drawer";

export default function Demo() {
  return (
    <div className="flex flex-wrap gap-3">
      {(["right", "left", "bottom"] as const).map((side) => (
        <Drawer key={side} side={side}>
          <DrawerTrigger render={<Button variant="outline" />}>
            From {side === "bottom" ? "below" : `the ${side}`}
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>SO-1042</DrawerTitle>
              <DrawerDescription>Acme Refinery</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <DescriptionList
                items={[
                  { term: "Goods", value: "Seamless pipe 6 in" },
                  { term: "Weight", value: "12.4 t" },
                  { term: "Due", value: "28 December" },
                ]}
              />
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button />}>Book a truck</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
