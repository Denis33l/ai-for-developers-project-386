import type { MeetingType } from "@app/api-client";

export function makeMeetingType(overrides: Partial<MeetingType> = {}): MeetingType {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Консультация",
    durationMinutes: 30,
    ...overrides,
  };
}
