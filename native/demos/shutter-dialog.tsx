import { View } from "react-native";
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
import { Text } from "@/registry/paradise/ui/text";

export default function Demo() {
  return (
    <View style={{ alignItems: "flex-start" }}>
      <ShutterDialog>
        <ShutterDialogTrigger render={<PushButton tone="navy" />}>
          Open bay shutter
        </ShutterDialogTrigger>
        <ShutterDialogContent bay="BAY 04" tone="navy">
          <ShutterDialogHeader>
            <ShutterDialogTitle>Dispatch gate clearance</ShutterDialogTitle>
            <ShutterDialogDescription>
              Confirm that the test report and packing list are strapped to bundle 14 before lifting
              the shutter.
            </ShutterDialogDescription>
          </ShutterDialogHeader>
          <ShutterDialogBody>
            <Text>The truck is parked at the west bay with 18 joints loaded.</Text>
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
    </View>
  );
}
