# Assessment test matrix

| Requirement | Expected verification |
|---|---|
| Registration | Valid attendee account; password stored as hash |
| Duplicate email | Conflict response; no duplicate account |
| Login | Correct password returns access token and HttpOnly refresh cookie |
| Password reset | Generic request response; reset token expires and is one-time; successful reset revokes refresh sessions |
| Invalid login | Generic unauthorized response |
| Protected API | Missing/expired JWT rejected |
| Admin role | Attendee receives 403 for admin routes |
| Unique event code | Duplicate create/update rejected |
| Search | Name, venue and event code match |
| Filters | Category/date/price filters compose correctly |
| Pagination | Page/limit bounded; correct total metadata |
| Booking count | Whole number >=1 and <= availability |
| Past event | Booking rejected |
| Booking snapshot | Unit price and total are stored at booking time |
| Seat decrement | Decrement occurs only with successful booking |
| Concurrency | Two requests for last seat cannot both succeed |
| Owner cancellation | Only booking owner can cancel |
| Start-time rule | Cannot cancel at/after event start |
| Double cancellation | Rejected; seat count restored once |
| Event update | Capacity cannot be reduced below sold tickets |
| Add seats | Total and available capacity increase together |
| Event deletion | Event with booking history cannot be deleted |
| Admin dashboard | Metrics/recent bookings/capacity match DB |
| Responsive UI | All 12 Stitch screen exports represented at mobile/desktop widths |

## Included automated tests
- `backend/src/shared/utils/booking-rules.test.ts`
- `backend/src/modules/events/events.schemas.test.ts`
- `backend/src/app.test.ts`
- `backend/src/modules/bookings/bookings.integration.test.ts` (requires `TEST_DATABASE_URL`)
- `backend/src/modules/events/events.integration.test.ts` (requires `TEST_DATABASE_URL`)
- `backend/src/modules/auth/auth.integration.test.ts` (requires `TEST_DATABASE_URL`)
- `frontend/src/lib/format.test.ts`
- `frontend/src/features/events/components/EventCard.test.tsx`
- `frontend/e2e/stagepass.spec.ts`

Database integration tests use only `TEST_DATABASE_URL`; setup rejects database names without `test` and never uses the development `.env` URL. CI provisions a fresh PostgreSQL 16 service and migrates only its `stagepass_test` database.

The Playwright config starts the frontend automatically and mocks API responses. Vitest excludes the E2E directory so the two runners remain isolated. Vitest produces HTML/JSON test reports and HTML/JSON coverage; Playwright produces an HTML report, JSON results, traces and failure screenshots.

Run `npm test`, `npm run test:integration`, `npm run test:coverage`, and `npm run test:e2e`. Do not report a green result for any command that was skipped or not executed.
