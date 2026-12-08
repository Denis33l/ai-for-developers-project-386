import { Link } from "react-router";

import { MeetingTypesPanel } from "@/components/MeetingTypesPanel";
import { Button } from "@/components/ui/button";

export function BookingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link className="font-semibold" to="/">
            Запись на звонок
          </Link>
          <Link
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            to="/admin"
          >
            Вход для администратора
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-6 py-12">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Запись</h1>
          <p className="text-muted-foreground">Выберите тип встречи, чтобы записаться на звонок.</p>
        </div>

        <section aria-labelledby="booking-meeting-types-heading" className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight" id="booking-meeting-types-heading">
            Типы встреч
          </h2>
          <MeetingTypesPanel />
        </section>

        <div>
          <Button asChild variant="outline">
            <Link to="/">На главную</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
