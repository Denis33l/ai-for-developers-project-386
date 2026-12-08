export const bookingFieldMessages = {
  name: "Укажите имя от 1 до 100 символов",
  email: "Укажите корректный email",
  comment: "Комментарий не должен превышать 500 символов",
} as const;

export type BookingGuestField = keyof typeof bookingFieldMessages;

export type BookingFieldErrors = Partial<Record<BookingGuestField, string>>;

export const bookingDetailFields: Record<string, BookingGuestField> = {
  "guest.name": "name",
  "guest.email": "email",
  "guest.comment": "comment",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateGuestDraft(
  name: string,
  email: string,
  comment: string,
): BookingFieldErrors {
  const errors: BookingFieldErrors = {};

  if (name.length < 1 || name.length > 100) {
    errors.name = bookingFieldMessages.name;
  }

  if (email.length < 1 || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.email = bookingFieldMessages.email;
  }

  if (comment.length > 500) {
    errors.comment = bookingFieldMessages.comment;
  }

  return errors;
}
