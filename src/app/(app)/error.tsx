"use client";

import { Button, Card, EmptyState } from "@/shared/ui";
import { TriangleAlert } from "lucide-react";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Card>
      <EmptyState
        icon={<TriangleAlert className="size-5" />}
        title="Something went wrong on this page"
        body={`Your data is safe. Try again, and if it keeps happening, share this reference with ICT support: ${error.digest ?? "n/a"}.`}
        action={<Button onClick={reset}>Try again</Button>}
      />
    </Card>
  );
}
