import { IconTrash } from "@tabler/icons-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
} from "@/registry/paradise/ui/alert-dialog";
import { Button } from "@/registry/paradise/ui/button";

export default function Demo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        Delete order
      </AlertDialogTrigger>
      <AlertDialogContent danger icon={<IconTrash />} title="Delete SO-1042?" action="Delete order">
        Its papers and remarks go with it. This cannot be undone.
      </AlertDialogContent>
    </AlertDialog>
  );
}
