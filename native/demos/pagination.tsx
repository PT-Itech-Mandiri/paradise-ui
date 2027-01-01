import * as React from "react";
import { Pagination } from "@/registry/paradise/ui/pagination";

export default function Demo() {
  const [page, setPage] = React.useState(4);
  return <Pagination page={page} size={25} total={287} noun="orders" onPageChange={setPage} />;
}
