import { View } from "react-native";
import { Alert } from "@/registry/paradise/ui/alert";
import { Button } from "@/registry/paradise/ui/button";

export default function Demo() {
  return (
    <View style={{ gap: 12 }}>
      <Alert title="The price list changes on 1 January">
        Quotations made before keep their price.
      </Alert>
      <Alert tone="success" title="The count is done" />
      <Alert
        tone="warning"
        title="Rack B is nearly full"
        action={
          <Button size="sm" variant="outline">
            Find room
          </Button>
        }
      />
      <Alert tone="destructive" title="The truck did not leave">
        The gate was closed. Call the driver.
      </Alert>
    </View>
  );
}
