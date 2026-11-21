import { Skeleton } from "@a31labs/rax/skeleton";
import { ComponentPage, Stack } from "../ComponentPage";

export function SkeletonPage() {
  return (
    <ComponentPage
      inUse={<Stack narrow><Skeleton width="60%" /><Skeleton width="100%" /><Skeleton width="85%" /></Stack>}
      code={`<Skeleton width="60%" />`}
    />
  );
}
