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
    <Dialog>
      <DialogTrigger render={<Button />}>Ask for a price</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ask for a price</DialogTitle>
          <DialogDescription>We answer within one working day.</DialogDescription>
        </DialogHeader>
        <DialogBody className="grid gap-4 pb-1">
          <Field>
            <FieldLabel>What do you need?</FieldLabel>
            <Input placeholder="240 m of 6 in pipe" />
          </Field>
          <Field>
            <FieldLabel>Mail</FieldLabel>
            <Input type="email" placeholder="name@example.com" />
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Send</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
