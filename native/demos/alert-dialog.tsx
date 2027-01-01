import { View } from "react-native";
import { IconTrash } from "@/registry/paradise/lib/icons";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
} from "@/registry/paradise/ui/alert-dialog";
import { Button } from "@/registry/paradise/ui/button";

export default function Demo() {
  return (
    <View style={{ alignItems: "flex-start" }}>
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="destructive" />}>
          Delete order
        </AlertDialogTrigger>
        <AlertDialogContent
          danger
          icon={<IconTrash />}
          title="Delete SO-1042?"
          action="Delete order"
        >
          Its papers and remarks go with it. This cannot be undone.
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}
