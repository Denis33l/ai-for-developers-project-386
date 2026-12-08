// ПРОТОТИП: черновые данные Admin Page. Удаляется после выбора варианта.

export type MeetingTypeFixture = {
  id: string;
  title: string;
  description?: string;
  durationMinutes: number;
};

export type Guest = {
  name: string;
  email: string;
  comment?: string;
};

export type BookingFixture = {
  id: string;
  typeTitle: string;
  date: string;
  start: string;
  end: string;
  guest: Guest;
};

export type Draft = {
  title: string;
  description: string;
  durationMinutes: number;
};

export type ValidationIssue = {
  field: string;
  message: string;
};

export type AdminState =
  | "ready"
  | "loading"
  | "error"
  | "emptyTypes"
  | "emptyBookings"
  | "createError"
  | "created";

export type AdminActions = {
  createType: (draft: Draft) => void;
  reset: () => void;
  retry: () => void;
  refresh: () => void;
};

export type AdminVariantProps = {
  state: AdminState;
  types: MeetingTypeFixture[];
  bookings: BookingFixture[];
  lastCreated: MeetingTypeFixture | null;
  refreshedAt: string | null;
  actions: AdminActions;
};

export const adminStates: { value: AdminState; label: string }[] = [
  { value: "ready", label: "Готово" },
  { value: "loading", label: "Загрузка" },
  { value: "error", label: "Ошибка сети" },
  { value: "emptyTypes", label: "Нет типов встреч" },
  { value: "emptyBookings", label: "Нет встреч" },
  { value: "createError", label: "Ошибка формы (400)" },
  { value: "created", label: "Тип создан" },
];

export const durations = Array.from({ length: 16 }, (_, index) => (index + 1) * 15);

export const meetingTypes: MeetingTypeFixture[] = [
  {
    id: "mt-consultation",
    title: "Консультация",
    description: "Разберём задачу и наметим план действий.",
    durationMinutes: 30,
  },
  {
    id: "mt-code-review",
    title: "Ревью кода",
    description: "Посмотрим код и предложим улучшения.",
    durationMinutes: 60,
  },
];

export const createdType: MeetingTypeFixture = {
  id: "mt-demo",
  title: "Демо-звонок",
  description: "Показываем, как работает создание типа встречи.",
  durationMinutes: 30,
};

export const serverIssues: ValidationIssue[] = [{ field: "title", message: "Укажите название" }];

export const emptyDraft: Draft = { title: "", description: "", durationMinutes: 30 };

export function moscowToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Moscow",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function addDays(date: string, days: number): string {
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function dayLabel(date: string): { weekday: string; day: string; month: string } {
  const value = new Date(`${date}T12:00:00Z`);
  const weekday = new Intl.DateTimeFormat("ru-RU", { weekday: "short", timeZone: "UTC" }).format(
    value,
  );
  const day = new Intl.DateTimeFormat("ru-RU", { day: "numeric", timeZone: "UTC" }).format(value);
  const month = new Intl.DateTimeFormat("ru-RU", { month: "short", timeZone: "UTC" }).format(value);

  return { weekday, day, month };
}

export function timeRange(start: string, minutes: number): string {
  const parts = start.split(":").map(Number);
  const total = (parts[0] ?? 0) * 60 + (parts[1] ?? 0) + minutes;
  const hours = Math.floor(total / 60) % 24;
  const mins = total % 60;

  return `${start}–${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

export function buildBookings(): BookingFixture[] {
  const today = moscowToday();

  return [
    {
      id: "bk-7f3a91",
      typeTitle: "Консультация",
      date: today,
      start: "09:30",
      end: "10:00",
      guest: {
        name: "Анна Петрова",
        email: "anna@example.com",
        comment: "Хочу обсудить проект.",
      },
    },
    {
      id: "bk-2c58d4",
      typeTitle: "Ревью кода",
      date: addDays(today, 1),
      start: "14:00",
      end: "15:00",
      guest: { name: "Иван Соколов", email: "ivan@example.com" },
    },
    {
      id: "bk-9b1e07",
      typeTitle: "Знакомство",
      date: addDays(today, 3),
      start: "10:00",
      end: "10:15",
      guest: { name: "Мария Волкова", email: "maria@example.com", comment: "Первый звонок." },
    },
  ];
}
