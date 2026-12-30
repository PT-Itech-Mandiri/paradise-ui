import * as React from "react";
import { Pagination } from "@/registry/paradise/ui/pagination";

export default function Demo() {
  const [page, setPage] = React.useState(4);
  const [size, setSize] = React.useState(25);
  return (
    <Pagination
      className="w-full max-w-2xl"
      page={page}
      size={size}
      total={287}
      noun="orders"
      onPageChange={setPage}
      onSizeChange={(s) => {
        setSize(s);
        setPage(1);
      }}
    />
  );
}
