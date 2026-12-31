import * as React from "react";
import { Presence } from "@/registry/paradise/lib/motion";
import { Alert } from "@/registry/paradise/ui/alert";
import { Button } from "@/registry/paradise/ui/button";

export default function Demo() {
  const [news, setNews] = React.useState(true);
  return (
    <div className="grid w-full max-w-xl gap-3">
      <Presence>
        {news && (
          <Alert
            key="news"
            title="The price list changes on 1 January"
            onClose={() => setNews(false)}
          >
            Quotations made before keep their price.
          </Alert>
        )}
      </Presence>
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
      {!news && (
        <Button
          size="sm"
          variant="ghost"
          className="justify-self-start"
          onClick={() => setNews(true)}
        >
          Show the first one again
        </Button>
      )}
    </div>
  );
}
