import { useSearchParams } from "react-router";

import { BookingPrototype } from "@/pages/booking-prototype/BookingPrototype";
import { PageStub } from "@/pages/PageStub";

export function BookingPage() {
  const [params] = useSearchParams();
  const variant = params.get("variant");

  if (import.meta.env.DEV && variant) {
    return <BookingPrototype variant={variant} />;
  }

  return <PageStub description="Выбор времени появится на следующем этапе." title="Запись" />;
}
