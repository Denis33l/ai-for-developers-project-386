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
}

model HealthResponse {
  status: "ok";
}
