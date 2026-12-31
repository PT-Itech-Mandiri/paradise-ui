import { PushButton } from "@/registry/paradise/ui/push-button";
import {
  ShutterDialog,
  ShutterDialogBody,
  ShutterDialogClose,
  ShutterDialogContent,
  ShutterDialogDescription,
  ShutterDialogFooter,
  ShutterDialogHeader,
  ShutterDialogTitle,
  ShutterDialogTrigger,
} from "@/registry/paradise/ui/shutter-dialog";

export default function Demo() {
  return (
    <ShutterDialog>
      <ShutterDialogTrigger render={<PushButton tone="navy" />}>
        Open bay shutter
      </ShutterDialogTrigger>
      <ShutterDialogContent bay="BAY 04" tone="navy">
        <ShutterDialogHeader>
          <ShutterDialogTitle>Dispatch gate clearance</ShutterDialogTitle>
          <ShutterDialogDescription>
            Confirm that the mill certificate and packing list are strapped to bundle 14 before
            lifting the shutter.
          </ShutterDialogDescription>
        </ShutterDialogHeader>
        <ShutterDialogBody>
          <p className="text-sm">
            Truck B 9421 KPA is parked at west bay with 18 seamless joints loaded.
          </p>
        </ShutterDialogBody>
        <ShutterDialogFooter>
          <ShutterDialogClose render={<PushButton size="sm" tone="cream" />}>
            Hold
          </ShutterDialogClose>
          <ShutterDialogClose render={<PushButton size="sm" tone="teal" />}>
            Clear bay
          </ShutterDialogClose>
        </ShutterDialogFooter>
      </ShutterDialogContent>
    </ShutterDialog>
  );
}
