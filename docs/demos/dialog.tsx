import * as React from "react";
import { useWork } from "@/registry/paradise/hooks/use-work";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
} from "@/registry/paradise/ui/alert-dialog";
import { Button } from "@/registry/paradise/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogStep,
  DialogTitle,
  DialogTrigger,
} from "@/registry/paradise/ui/dialog";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";
import { Textarea } from "@/registry/paradise/ui/textarea";

const STEPS = ["What do you need?", "Where does it go?", "Who gets the price?"];
const send = () => new Promise((done) => setTimeout(done, 900));

/** Three steps in one dialog. The box follows their height, and each comes from the side it lies on. */
function Steps() {
  const [at, setAt] = React.useState(0);
  const last = at === STEPS.length - 1;
  const work = useWork(send);
  return (
    <Dialog onOpenChange={(open) => open && setAt(0)}>
      <DialogTrigger render={<Button variant="outline" />}>In three steps</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{STEPS[at]}</DialogTitle>
          <DialogDescription>{`Step ${at + 1} of ${STEPS.length}`}</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <DialogStep at={at} className="grid gap-4 pb-1">
            {at === 0 && (
              <Field key="goods">
                <FieldLabel>Goods</FieldLabel>
                <Input placeholder="240 m of 6 in pipe" />
              </Field>
            )}
            {at === 1 && (
              <React.Fragment key="place">
                <Field>
                  <FieldLabel>Address</FieldLabel>
                  <Textarea placeholder="Gate 3, Test Road 12" />
                </Field>
                <Field>
                  <FieldLabel>Unload from</FieldLabel>
                  <Input type="time" defaultValue="08:30" />
                </Field>
              </React.Fragment>
            )}
            {last && (
              <Field key="mail">
                <FieldLabel>Mail</FieldLabel>
                <Input type="email" placeholder="name@example.com" />
              </Field>
            )}
          </DialogStep>
        </DialogBody>
        <DialogFooter className="sm:justify-between">
          <Button
            variant="outline"
            disabled={!at}
            focusableWhenDisabled
            onClick={() => setAt(at - 1)}
          >
            Back
          </Button>
          <Button state={work.state} onClick={() => (last ? void work.run() : setAt(at + 1))}>
            {last ? "Send" : "Next"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
export default function Demo() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-wrap gap-3">
      <Dialog open={open} onOpenChange={setOpen}>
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
            {/* One over the other: the one behind steps back. */}
            <AlertDialog>
              <AlertDialogTrigger render={<Button variant="ghost" className="sm:mr-auto" />}>
                Throw away
              </AlertDialogTrigger>
              <AlertDialogContent
                danger
                title="Throw the question away?"
                action="Throw away"
                onAction={() => setOpen(false)}
              >
                What you wrote is gone then.
              </AlertDialogContent>
            </AlertDialog>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <DialogClose render={<Button />}>Send</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Steps />
    </div>
  );
}
