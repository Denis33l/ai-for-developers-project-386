import "@typespec/http";
import "@typespec/openapi3";

using Http;

@service(#{ title: "Call Booking API" })
@doc("Упрощённый сервис записи на звонок.")
namespace CallBooking;

@route("/api")
namespace Api {
  @doc("Возвращает ok, когда API запущен и отвечает.")
  @get
  @route("/health")
  op health(): HealthResponse;

  @doc("Публичный список типов встреч в порядке создания.")
  @get
  @route("/meeting-types")
  op listMeetingTypes(): MeetingType[];

  @doc("Создаёт тип встречи.")
  @post
  @route("/meeting-types")
  op createMeetingType(@body body: CreateMeetingTypeRequest): {
    @statusCode statusCode: 201;
    @body body: MeetingType;
  };

  @doc("Возвращает свободные слоты типа встречи на всё 14-дневное окно.")
  @get
  @route("/meeting-types/{meetingTypeId}/slots")
  op listSlots(@path @format("uuid") meetingTypeId: string): DaySlots[];

  @doc("Создаёт Booking: Guest занимает свободный Slot.")
  @post
  @route("/bookings")
  op createBooking(@body body: CreateBookingRequest): {
    @statusCode statusCode: 201;
    @body body: Booking;
  };
}

@doc("Тип встречи: шаблон, который задаёт содержание и длительность встречи.")
model MeetingType {
  @doc("Идентификатор типа встречи (UUID v4).")
  @format("uuid")
  id: string;

  @doc("Название типа встречи.")
  @minLength(1)
  @maxLength(100)
  title: string;

  @doc("Описание типа встречи.")
  @maxLength(500)
  description?: string;

  @doc("Длительность встречи в минутах: от 15 до 240, кратна 15.")
  durationMinutes: MeetingDuration;
}

@doc("Данные для создания типа встречи.")
model CreateMeetingTypeRequest {
  @doc("Название типа встречи: 1–100 символов после удаления пробелов по краям.")
  @minLength(1)
  @maxLength(100)
  title: string;

  @doc("Описание типа встречи: до 500 символов; если не задано, в ответе отсутствует.")
  @maxLength(500)
  description?: string;

  @doc("Длительность встречи в минутах: от 15 до 240, кратна 15.")
  durationMinutes: MeetingDuration;
}

@doc("День календаря записи: дата в Europe/Moscow и свободные слоты дня.")
model DaySlots {
  @doc("Дата в часовом поясе Europe/Moscow.")
  date: plainDate;

  @doc("Свободные слоты дня по возрастанию; может быть пустым.")
  slots: Slot[];
}

@doc("Свободный слот: полуинтервал [dateStart, dateEnd).")
model Slot {
  @doc("Начало слота, UTC.")
  dateStart: utcDateTime;

  @doc("Конец слота, UTC; равен dateStart + durationMinutes.")
  dateEnd: utcDateTime;
}

@doc("Запрос на создание Booking.")
model CreateBookingRequest {
  @doc("Идентификатор типа встречи.")
  @format("uuid")
  meetingTypeId: string;

  @doc("Начало слота, UTC; обязано совпасть со стартом свободного слота.")
  dateStart: utcDateTime;

  @doc("Данные Guest.")
  guest: GuestData;
}

@doc("Данные Guest: имя, email и необязательный комментарий.")
model GuestData {
  @doc("Имя: 1–100 символов после удаления пробелов по краям.")
  @minLength(1)
  @maxLength(100)
  name: string;

  @doc("Email: валидный адрес до 254 символов; регистр сохраняется.")
  @maxLength(254)
  @format("email")
  email: string;

  @doc("Комментарий: до 500 символов; если пуст, в ответе отсутствует.")
  @maxLength(500)
  comment?: string;
}

@doc("Booking: запись Guest на Meeting Type в конкретный Slot.")
model Booking {
  @doc("Идентификатор брони (UUID v4).")
  @format("uuid")
  id: string;

  @doc("Тип встречи, на который записан Guest.")
  meetingType: MeetingTypeRef;

  @doc("Начало слота, UTC.")
  dateStart: utcDateTime;

  @doc("Конец слота, UTC; равен dateStart + durationMinutes.")
  dateEnd: utcDateTime;

  @doc("Данные Guest.")
  guest: GuestData;

  @doc("Момент создания брони, UTC.")
  createdAt: utcDateTime;
}

@doc("Краткие сведения о типе встречи внутри Booking.")
model MeetingTypeRef {
  @doc("Идентификатор типа встречи.")
  @format("uuid")
  id: string;

  @doc("Название типа встречи.")
  title: string;
}

@doc("Допустимая длительность встречи в минутах: 15–240 с шагом 15.")
union MeetingDuration {
  d15: 15,
  d30: 30,
  d45: 45,
  d60: 60,
  d75: 75,
  d90: 90,
  d105: 105,
  d120: 120,
  d135: 135,
  d150: 150,
  d165: 165,
  d180: 180,
  d195: 195,
  d210: 210,
  d225: 225,
  d240: 240,
}

model HealthResponse {
  status: "ok";
}
