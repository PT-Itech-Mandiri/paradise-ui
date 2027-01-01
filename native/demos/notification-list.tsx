import * as React from "react";
import { type Notice, NotificationList } from "@/registry/paradise/ui/notification-list";

const TITLES = ["A file is ready", "Someone replied", "A job failed", "A review is waiting"];
const start = () => {
  const now = Date.now();
  return Array.from({ length: 12 }, (_, i): Notice => ({
    id: String(i),
    title: TITLES[i % TITLES.length]!,
    text: `Number ${12 - i} in the queue`,
    at: new Date(now - i * 7 * 3_600_000),
    read: i > 2,
  }));
};
export default function Demo() {
  const [items, setItems] = React.useState(start);
  return (
    <NotificationList style={{ maxWidth: 448 }} size={5} items={items} onItemsChange={setItems} />
  );
}
