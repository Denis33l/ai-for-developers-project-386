import { zCreateMeetingTypeRequest, zMeetingType } from "@app/api-client/zod";

export type MeetingType = ReturnType<typeof zMeetingType.parse>;
export type CreateMeetingTypeInput = ReturnType<typeof zCreateMeetingTypeRequest.parse>;

export type Store = {
  meetingTypes: MeetingType[];
};

export function createStore(): Store {
  return { meetingTypes: [] };
}
