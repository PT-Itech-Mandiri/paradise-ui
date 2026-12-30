import { Badge } from "@/registry/paradise/ui/badge";
import { Button } from "@/registry/paradise/ui/button";
import {
  Card,
  CardAction,
  CardBody,
  CardFooter,
  CardHeader,
  CardText,
  CardTitle,
} from "@/registry/paradise/ui/card";

export default function Demo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>SO-1042</CardTitle>
        <CardText>Acme Refinery</CardText>
        <CardAction>
          <Badge dot variant="info">
            On the road
          </Badge>
        </CardAction>
      </CardHeader>
      <CardBody>36 pipes of 6 inch, 12.4 tons, due on 28 December.</CardBody>
      <CardFooter>
        <Button size="sm">Open</Button>
        <Button size="sm" variant="ghost">
          Where is it?
        </Button>
      </CardFooter>
    </Card>
  );
}
