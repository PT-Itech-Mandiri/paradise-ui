import { Button } from "@/registry/paradise/ui/button";
import { Comment } from "@/registry/paradise/ui/comment";

export default function Demo() {
  return (
    <Comment
      className="w-full max-w-lg"
      name="Ada Flange"
      role="Purchasing"
      time="Monday, 14:10"
      actions={
        <Button size="sm" variant="ghost">
          Reply
        </Button>
      }
      replies={
        <Comment name="Tom Valve" role="Sales" time="Monday, 15:02">
          I tell the customer.
        </Comment>
      }
    >
      The next 10 inch lot is on the ship.
    </Comment>
  );
}
