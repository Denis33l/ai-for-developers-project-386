import { zBooking, zCreateMeetingTypeRequest, zMeetingType } from "@app/api-client/zod";

export type MeetingType = ReturnType<typeof zMeetingType.parse>;
export type CreateMeetingTypeInput = ReturnType<typeof zCreateMeetingTypeRequest.parse>;
export type Booking = ReturnType<typeof zBooking.parse>;

export type Store = {
  meetingTypes: MeetingType[];
  bookings: Booking[];
};

export function createStore(): Store {
  return { meetingTypes: [], bookings: [] };
}
