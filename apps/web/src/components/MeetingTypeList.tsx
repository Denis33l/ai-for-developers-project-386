import type { MeetingType } from "@app/api-client";

import { formatDuration } from "@/lib/format";

type MeetingTypeListProps = {
  items: MeetingType[];
};

export function MeetingTypeList({ items }: MeetingTypeListProps) {
  return (
    <ul aria-label="Типы встреч" className="space-y-3">
      {items.map((item) => (
        <li className="rounded-lg border bg-card p-4" key={item.id}>
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-medium">{item.title}</p>
            <p className="shrink-0 text-sm text-muted-foreground">
              {formatDuration(item.durationMinutes)}
            </p>
          </div>
          {item.description ? (
            <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
