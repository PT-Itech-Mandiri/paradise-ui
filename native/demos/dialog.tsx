import { View } from "react-native";
import { Button } from "@/registry/paradise/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/paradise/ui/dialog";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";

export default function Demo() {
  return (
    <View style={{ alignItems: "flex-start" }}>
      <Dialog>
        <DialogTrigger render={<Button />}>Request a sample</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request a sample</DialogTitle>
            <DialogDescription>We answer within one working day.</DialogDescription>
          </DialogHeader>
          <DialogBody style={{ gap: 16, paddingBottom: 4 }}>
            <Field>
              <FieldLabel>What do you need?</FieldLabel>
              <Input placeholder="240 m of 6 in pipe" />
            </Field>
            <Field>
              <FieldLabel>Mail</FieldLabel>
              <Input inputMode="email" autoCapitalize="none" placeholder="name@example.com" />
            </Field>
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <DialogClose render={<Button />}>Send</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  );
}
