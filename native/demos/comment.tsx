import { Button } from "@/registry/paradise/ui/button";
import { Comment } from "@/registry/paradise/ui/comment";

export default function Demo() {
  return (
    <Comment
      style={{ maxWidth: 512 }}
      name="Purchasing"
      role="Buyer"
      time="Monday, 14:10"
      actions={
        <Button size="sm" variant="ghost">
          Reply
        </Button>
      }
      replies={
        <Comment name="Sales" role="Desk" time="Monday, 15:02">
          I tell the customer.
        </Comment>
      }
    >
      The next 10 inch lot is on the ship.
    </Comment>
  );
}
