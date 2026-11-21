import { Pagination } from "@a31labs/rax/pagination";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

const noop = () => {};

function Live() {
  const [page, setPage] = useState(0);
  return <Pagination page={page} pageCount={12} onPageChange={setPage} />;
}

export function PaginationPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={
        <Stack>
          <Pagination aria-label="First page" page={0} pageCount={3} onPageChange={noop} />
          <Pagination aria-label="Last page" page={2} pageCount={3} onPageChange={noop} />
        </Stack>
      }
      code={`<Pagination page={page} pageCount={pageCount} onPageChange={setPage} /> {/* page is 0-based */}`}
    />
  );
}
