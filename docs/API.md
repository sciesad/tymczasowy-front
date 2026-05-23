# API — kontrakt dla backendu

Dokument opisuje endpointy i struktury JSON używane przez frontend (MSW). Nazwy pól są w **snake_case**, tak jak w kodzie (`src/features/*/api`, `src/entities/*`).

> **Stan:** większość endpointów jest już zmockowana w MSW. Sekcja [Planowane — opinie](#planowane--opinie) opisuje kontrakt zaplanowany w `src/features/opinions/_docs/`, jeszcze bez handlerów.

---

## Konwencje

| Temat | Wartość |
|--------|---------|
| `Content-Type` | `application/json` |
| Identyfikatory | string, np. `user-…`, `service-…`, `reservation-…` |
| Data | `YYYY-MM-DD` |
| Godzina | `HH:MM` (24h) |
| Role użytkownika | `normal` \| `owner` |
| Dzień tygodnia | `monday` … `sunday` |
| Status rezerwacji | `to-accept` \| `accepted` \| `done` |
| Kategoria usługi | `Fryzjer`, `Barber`, `Kosmetyka`, `Paznokcie`, `Masaż`, `Brwi i rzęsy` |
| `time_span` | liczba całkowita × **30 min** (np. `2` = 60 min, max `8` = 240 min) |
| `working_hours_range` | string, np. `09:00-17:00` |
| `price` | liczba całkowita, PLN |

### Uwierzytelnianie (mock vs produkcja)

Frontend (MSW) po logowaniu/rejestracji zapisuje `sessionId` i wysyła nagłówek:

```http
x-mock-session-id: <sessionId>
```

Na produkcji backend może użyć np. **cookie sesji** lub **Bearer token** — ważne, żeby chronione endpointy zwracały `401` / `403` zgodnie z tabelami poniżej. Frontend da się przełączyć na inny nagłówek bez zmiany kształtu JSON.

### Błędy walidacji / biznesowe

Wspólny kształt (warianty per feature):

```json
{
  "message": "Popraw oznaczone pola.",
  "fieldErrors": {
    "email": "Podaj poprawny adres e-mail."
  }
}
```

Rezerwacje dodatkowo mogą zwracać `code`:

```json
{
  "message": "Ten termin jest już zajęty. Wybierz inny.",
  "code": "slot_unavailable",
  "fieldErrors": {}
}
```

---

## Wspólne typy

### `PublicUser` (odpowiedź auth, bez hasła)

**Klient (`type: "normal"`):**

```json
{
  "id": "user-…",
  "type": "normal",
  "first_name": "Anna",
  "last_name": "Kowalska",
  "email": "anna@example.com",
  "description": "…",
  "photo_url": "https://…"
}
```

**Właściciel (`type: "owner"`):** jak wyżej plus:

```json
{
  "company_name": "Studio Anna",
  "city": "Kraków",
  "address": "ul. Przykładowa 1",
  "working_hours_range": "09:00-17:00",
  "working_days": ["monday", "tuesday", "wednesday", "thursday", "friday"]
}
```

### `ServiceItem`

```json
{
  "id": "service-…",
  "user_id": "user-owner-1",
  "category": "Fryzjer",
  "title": "Strzyżenie damskie",
  "description": "Opis usługi (min. 12 znaków w walidacji).",
  "price": 120,
  "time_span": 2,
  "future_reservations_count": 0
}
```

### `ServicePayload` (create / update)

```json
{
  "category": "Fryzjer",
  "title": "Strzyżenie damskie",
  "description": "Opis usługi…",
  "price": 120,
  "time_span": 2
}
```

### `Reservation`

```json
{
  "id": "reservation-…",
  "service_id": "service-…",
  "owner_id": "user-owner-1",
  "user_id": "user-normal-1",
  "date": "2026-06-15",
  "start_time": "10:00",
  "end_time": "11:00",
  "status": "to-accept",
  "created_at": "2026-05-20T08:00:00.000Z"
}
```

### `OpinionSummary` (agregat na liście / profilu)

```json
{
  "average_rate": 4.8,
  "count": 12
}
```

`average_rate` może być `null`, gdy `count === 0`.

### `AvailabilityEntry` (kalendarz rezerwacji)

```json
{
  "service_id": "service-…",
  "owner_id": "user-owner-1",
  "date": "2026-06-15",
  "start_time": "10:00",
  "end_time": "11:00"
}
```

---

## Auth

### `POST /auth/register`

Rejestracja klienta lub właściciela.

**Body — klient:**

```json
{
  "type": "normal",
  "first_name": "Anna",
  "last_name": "Kowalska",
  "email": "anna@example.com",
  "password": "haslo1234"
}
```

**Body — właściciel:**

```json
{
  "type": "owner",
  "first_name": "Jan",
  "last_name": "Nowak",
  "email": "jan@salon.pl",
  "password": "haslo1234",
  "company_name": "Salon Jan",
  "city": "Warszawa",
  "address": "ul. Główna 10",
  "working_hours_range": "09:00-18:00",
  "working_days": ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
}
```

| Status | Odpowiedź |
|--------|-----------|
| `201` | `{ "sessionId": "…", "user": PublicUser }` |
| `400` | błąd walidacji (`fieldErrors`) |
| `409` | email zajęty (`fieldErrors.email`) |

---

### `POST /auth/login`

**Body:**

```json
{
  "email": "anna@example.com",
  "password": "haslo1234"
}
```

| Status | Odpowiedź |
|--------|-----------|
| `200` | `{ "sessionId": "…", "user": PublicUser }` |
| `400` | walidacja |
| `401` | złe dane logowania |

---

### `POST /auth/logout`

Wymaga sesji (nagłówek mock).

| Status | Odpowiedź |
|--------|-----------|
| `200` | `{ "ok": true }` |

---

### `GET /auth/me`

| Status | Odpowiedź |
|--------|-----------|
| `200` | `{ "user": PublicUser \| null }` |
| `401` | sesja nieaktualna → `{ "user": null }` |

---

## Wyszukiwanie dostawców (publiczne)

### `GET /providers`

Lista salonów z usługami, filtrami i paginacją.

**Query:**

| Parametr | Typ | Domyślnie | Opis |
|----------|-----|-----------|------|
| `search` | string | `""` | Fraza (imię, firma, miasto, usługi…) |
| `category` | string | `""` | Kategoria usługi lub puste |
| `city` | string | `""` | Dokładne miasto właściciela |
| `owner_id` | string | `""` | Konkretny właściciel |
| `sort` | enum | `relevance` | `relevance` \| `rating_desc` \| `price_asc` \| `price_desc` |
| `page` | number | `1` | ≥ 1 |
| `page_size` | number | `10` | 1–50 |

**Odpowiedź `200`:**

```json
{
  "filters": {
    "categories": ["Barber", "Fryzjer"],
    "cities": ["Kraków", "Warszawa"],
    "owners": [{ "id": "user-owner-1", "label": "Salon Anna" }]
  },
  "items": [
    {
      "owner": {
        "id": "user-owner-1",
        "first_name": "Anna",
        "last_name": "Kowalska",
        "company_name": "Studio Anna",
        "city": "Kraków",
        "address": "ul. …",
        "description": "…",
        "photo_url": "https://…"
      },
      "opinion_summary": { "average_rate": 4.8, "count": 3 },
      "services": [
        {
          "id": "service-…",
          "title": "Strzyżenie",
          "description": "…",
          "category": "Fryzjer",
          "price": 120,
          "time_span": 2
        }
      ]
    }
  ],
  "page": 1,
  "page_size": 10,
  "total_items": 42,
  "total_pages": 5
}
```

Uwaga: w wynikach są tylko właściciele z co najmniej jedną usługą (po filtrze kategorii).

---

## Profil właściciela (publiczny + edycja)

### `GET /owners/:ownerId`

Profil publiczny salonu.

| Status | Odpowiedź |
|--------|-----------|
| `200` | `OwnerProfileResponse` (poniżej) |
| `404` | `{ "message": "Nie znaleziono profilu tego salonu." }` |

```json
{
  "owner": {
    "id": "user-owner-1",
    "first_name": "Anna",
    "last_name": "Kowalska",
    "company_name": "Studio Anna",
    "city": "Kraków",
    "address": "ul. …",
    "description": "…",
    "photo_url": "https://…",
    "working_hours_range": "09:00-17:00",
    "working_days": ["monday", "tuesday", "wednesday", "thursday", "friday"]
  },
  "opinion_summary": { "average_rate": 4.8, "count": 3 },
  "services": [
    {
      "id": "service-…",
      "title": "…",
      "description": "…",
      "category": "Fryzjer",
      "price": 120,
      "time_span": 2
    }
  ]
}
```

---

### `PATCH /owners/:ownerId/profile`

Edycja własnego profilu firmy. **Tylko zalogowany właściciel**, `ownerId` = id z sesji.

**Body** (wszystkie pola wymagane w payloadzie edycji):

```json
{
  "first_name": "Anna",
  "last_name": "Kowalska",
  "company_name": "Studio Anna",
  "city": "Kraków",
  "address": "ul. Przykładowa 10",
  "description": "Krótki opis salonu",
  "photo_url": "https://…",
  "working_hours_range": "09:00-17:00",
  "working_days": ["monday", "tuesday", "wednesday", "thursday", "friday"]
}
```

| Status | Odpowiedź |
|--------|-----------|
| `200` | `OwnerProfileResponse` |
| `400` | walidacja |
| `401` | brak sesji |
| `403` | nie właściciel / cudzy profil |
| `404` | brak właściciela |

---

## Usługi

### `GET /services`

| Query | Opis |
|--------|------|
| `mine=true` | Usługi zalogowanego właściciela (wymaga sesji + roli `owner`) |
| `owner_id=<id>` | Usługi danego właściciela (publiczne) |
| _(brak)_ | Wszystkie usługi |

**Odpowiedź `200`:**

```json
{
  "services": [ /* ServiceItem[] */ ]
}
```

| Status | Kiedy |
|--------|--------|
| `401` | `mine=true` bez sesji |
| `403` | `mine=true` jako `normal` |

---

### `POST /services`

Tworzenie usługi. **Tylko właściciel.**

**Body:** `ServicePayload`

| Status | Odpowiedź |
|--------|-----------|
| `201` | `{ "service": ServiceItem }` (`future_reservations_count: 0`) |
| `400` | walidacja |
| `401` / `403` | brak uprawnień |

---

### `PATCH /services/:serviceId`

**Body:** `ServicePayload`  
**Odpowiedź `200`:** `{ "service": ServiceItem }`

| Status | Kiedy |
|--------|--------|
| `404` | nie znaleziono |
| `403` | cudza usługa |

---

### `DELETE /services/:serviceId`

| Status | Odpowiedź |
|--------|-----------|
| `200` | `{ "ok": true }` |
| `409` | `future_reservations_count > 0` |

---

## Rezerwacja — kontekst i kalendarz

### `GET /booking/context/:serviceId`

Dane do ekranu rezerwacji (usługa + właściciel).

**Odpowiedź `200`:**

```json
{
  "service": { /* ServiceItem */ },
  "owner": {
    "id": "user-owner-1",
    "type": "owner",
    "first_name": "Anna",
    "last_name": "Kowalska",
    "company_name": "Studio Anna",
    "city": "Kraków",
    "address": "ul. …",
    "photo_url": "https://…",
    "working_days": ["monday", "tuesday"],
    "working_hours_range": "09:00-17:00"
  }
}
```

| Status | `code` (opcjonalnie) |
|--------|----------------------|
| `404` | `service_not_found`, `owner_not_found` |

---

### `GET /calendar/:month_number`

Wolne sloty w danym miesiącu (1–12).

**Query:**

| Parametr | Wymagany | Opis |
|----------|----------|------|
| `service_id` | tak | Usługa (czas z `time_span`) |
| `owner_id` | nie | Weryfikacja zgodności z właścicielem usługi |
| `year` | nie | Domyślnie rok „logiczny” po stronie serwera |

**Odpowiedź `200`:**

```json
{
  "month": 6,
  "year": 2026,
  "entries": [ /* AvailabilityEntry[] — tylko wolne terminy */ ]
}
```

| Status | `code` |
|--------|--------|
| `400` | `invalid_month`, `invalid_query`, `owner_mismatch` |
| `404` | `service_not_found`, `owner_not_found` |

---

## Rezerwacje

### `POST /reservations`

Utworzenie rezerwacji. **Tylko zalogowany `normal`.**

**Body:**

```json
{
  "service_id": "service-…",
  "date": "2026-06-15",
  "start_time": "10:00"
}
```

Serwer ustawia `end_time` z czasu usługi, `status: "to-accept"`, `owner_id` / `user_id` z kontekstu.

| Status | Odpowiedź / `code` |
|--------|---------------------|
| `201` | `{ "reservation": Reservation }` |
| `401` | `unauthenticated` |
| `403` | `forbidden_role` (właściciel nie może rezerwować) |
| `409` | `slot_unavailable` |
| `404` | `service_not_found`, `owner_not_found` |

Po utworzeniu: zwiększenie `future_reservations_count` na usłudze.

---

### `GET /reservations`

Lista rezerwacji bieżącego użytkownika:

- `normal` → własne rezerwacje (`user_id`)
- `owner` → rezerwacje salonu (`owner_id`)

**Odpowiedź `200`:**

```json
{
  "items": [
    {
      "reservation": { /* Reservation */ },
      "service": {
        "id": "service-…",
        "title": "…",
        "category": "Fryzjer",
        "price": 120,
        "time_span": 2
      },
      "owner": {
        "id": "user-owner-1",
        "first_name": "Anna",
        "last_name": "Kowalska",
        "company_name": "Studio Anna",
        "city": "Kraków"
      },
      "customer": {
        "id": "user-normal-1",
        "first_name": "Piotr",
        "last_name": "Wiśniewski",
        "email": "piotr@example.com"
      }
    }
  ]
}
```

`customer` / `owner` / `service` mogą być `null`, jeśli brak danych w bazie.

Sortowanie (mock): nadchodzące pierwsze, potem po dacie/godzinie.

| Status | `code` |
|--------|--------|
| `401` | `unauthenticated` |

---

### `PATCH /reservations/:reservationId`

Zmiana statusu. **Tylko właściciel** rezerwacji swojego salonu.

**Body:**

```json
{
  "status": "accepted"
}
```

Dozwolone przejścia (mock):

| Z | Na |
|---|-----|
| `to-accept` | `accepted` |
| `accepted` | `done` |

| Status | `code` |
|--------|--------|
| `200` | `{ "item": ReservationListItem }` |
| `409` | `invalid_transition` |
| `403` | `forbidden_role`, `forbidden_owner` |

Przy `done` z nadchodzącej wizyty: dekrement `future_reservations_count`.

---

### `DELETE /reservations/:reservationId`

Anulowanie przez **klienta** (`normal`), tylko własna, nadchodząca, nie `done`.

| Status | `code` |
|--------|--------|
| `200` | `{ "ok": true }` |
| `403` | `forbidden_role`, `forbidden_user` |
| `409` | `reservation_done`, `reservation_past` |

---

## Planowane — opinie

Frontend ma już `opinion_summary` w wyszukiwaniu i profilu (z fixture’ów). Pełny CRUD opinii jest w specyfikacji, **bez MSW handlerów**.

### Model `Opinion` (propozycja)

```json
{
  "id": "opinion-…",
  "owner_id": "user-owner-1",
  "author_user_id": "user-normal-1",
  "rate": 5,
  "comment": "Bardzo polecam!",
  "created_at": "2026-05-20T10:00:00.000Z",
  "updated_at": "2026-05-20T10:00:00.000Z"
}
```

`rate`: liczba **1–5**. Tworzenie wymaga co najmniej jednej rezerwacji `done` u danego właściciela.

---

### `GET /owners/:ownerId/opinions` _(planowane)_

| Status | Odpowiedź |
|--------|-----------|
| `200` | `{ "items": Opinion[], "summary": OpinionSummary }` |
| `404` | brak właściciela |

---

### `POST /opinions` _(planowane)_

**Tylko `normal`.**

```json
{
  "owner_id": "user-owner-1",
  "rate": 5,
  "comment": "Świetna obsługa"
}
```

| Status | Kiedy |
|--------|--------|
| `201` | `{ "opinion": Opinion }` |
| `403` | właściciel / brak uprawnień |
| `409` | brak zakończonej wizyty / duplikat opinii (do ustalenia) |

---

### `PATCH /opinions/:opinionId` _(planowane)_

**Tylko autor.**

```json
{
  "rate": 4,
  "comment": "Poprawiony komentarz"
}
```

---

### `DELETE /opinions/:opinionId` _(planowane, opcjonalnie)_

Tylko własna opinia.

---

## Mapa endpointów (skrót)

| Metoda | Ścieżka | Auth | Rola |
|--------|---------|------|------|
| POST | `/auth/register` | — | — |
| POST | `/auth/login` | — | — |
| POST | `/auth/logout` | sesja | * |
| GET | `/auth/me` | opcjonalna | * |
| GET | `/providers` | — | publiczne |
| GET | `/owners/:ownerId` | — | publiczne |
| PATCH | `/owners/:ownerId/profile` | sesja | owner (self) |
| GET | `/services` | opcjonalna | `mine` → owner |
| POST | `/services` | sesja | owner |
| PATCH | `/services/:serviceId` | sesja | owner |
| DELETE | `/services/:serviceId` | sesja | owner |
| GET | `/booking/context/:serviceId` | — | publiczne |
| GET | `/calendar/:month_number` | — | publiczne |
| POST | `/reservations` | sesja | normal |
| GET | `/reservations` | sesja | normal / owner |
| PATCH | `/reservations/:reservationId` | sesja | owner |
| DELETE | `/reservations/:reservationId` | sesja | normal |
| GET | `/owners/:ownerId/opinions` | — | planowane |
| POST | `/opinions` | sesja | planowane, normal |
| PATCH | `/opinions/:opinionId` | sesja | planowane, autor |
| DELETE | `/opinions/:opinionId` | sesja | planowane |

---

## Odniesienia w repozytorium

| Obszar | Pliki |
|--------|--------|
| Auth | `src/features/auth/api/auth.handlers.ts`, `model/auth.schemas.ts` |
| Wyszukiwanie | `src/features/provider-search/api/provider-search.handlers.ts` |
| Profil właściciela | `src/features/owner-profile/api/owner-profile.handlers.ts` |
| Usługi | `src/features/service-management/api/service-management.handlers.ts`, `src/entities/service/` |
| Rezerwacja | `src/features/booking/api/booking.handlers.ts` |
| Rezerwacje (lista/status) | `src/features/reservation-management/api/reservation-management.handlers.ts`, `src/entities/reservation/` |
| Opinie (plan) | `src/features/opinions/_docs/spec.md`, `design.md` |
