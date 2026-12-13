# Architecture decisions

## Frontend
- Feature folders own their pages, API functions, hooks and components.
- TanStack Query owns remote/server state and cache invalidation.
- Zustand owns the authenticated user and readiness state.
- Access JWT is held in module memory, not localStorage.
- Refresh token is an opaque, rotating HttpOnly cookie; refresh tokens are stored hashed in PostgreSQL.
- React Router route guards are a UX layer; backend authorization remains authoritative.
- CSS Modules isolate component styles; global CSS only defines tokens and reset/accessibility rules.

## Backend
- Routes bind HTTP paths and middleware.
- Controllers translate HTTP request/response shapes.
- Services own use cases and business rules.
- Repositories isolate common persistence reads/writes.
- Prisma is used for database access and transactions.
- Shared errors and validation middleware keep error behavior consistent.
- Admin authorization checks the signed role claim; access tokens are short-lived.

## Transaction safety
Booking:
1. Read event and validate start time/current capacity.
2. Conditionally decrement only if the event is still upcoming and capacity is still sufficient.
3. Create booking with price snapshot in the same transaction.
4. If any step fails, transaction rollback leaves capacity unchanged.

Cancellation:
1. Find booking scoped to the authenticated owner.
2. Verify confirmed status and event has not started.
3. Conditionally transition confirmed -> cancelled.
4. Restore seats in the same transaction.
5. Concurrent duplicate cancellation can only perform one status transition.

## Security boundaries
- Browser controls are not authorization.
- The backend validates all user input with Zod.
- Public registration never accepts a role.
- Passwords use bcrypt hashes.
- JWT secret and database URL stay on the server.
- Refresh cookies are HttpOnly, Secure in production and SameSite configured.
- CORS uses explicit configured origins; refresh/logout validate request Origin.
- Helmet and rate limiting are enabled.
- PostgreSQL foreign keys, unique indexes and CHECK constraints enforce invariants.
