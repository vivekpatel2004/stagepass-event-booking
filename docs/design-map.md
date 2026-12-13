# Stitch-to-React design map

The supplied Stitch export is retained under `design-reference/stitch-source/`.

| Stitch export | React implementation | Responsive approach |
|---|---|---|
| `upcoming_events/code.html` | `features/events/pages/DiscoverPage.tsx`, `EventFilters`, `EventCard`, `BookingModal` | Responsive grid collapses to one column |
| `upcoming_events_mobile/code.html` | Same Discover page and components | Mobile CSS, horizontal category chips and fluid cards |
| `event_details/code.html` | `features/events/pages/EventDetailsPage.tsx` | Details + booking panel |
| `event_details_mobile/code.html` | Same Event Details page | Stacked details and booking panel |
| `my_bookings/code.html` | `features/bookings/pages/MyBookingsPage.tsx`, `BookingCard` | Summary metrics, booking tabs and fluid booking cards |
| `my_bookings_mobile/code.html` | Same My Bookings page | Single-column cards and scrollable tabs |
| `sign_in_register/code.html` | `features/auth/pages/AuthPage.tsx` | Centered responsive sign-in, registration, forgot-password and reset-password forms |
| `sign_in_register_mobile/code.html` | Same auth page | Narrow full-width card |
| `admin_dashboard/code.html` | `features/admin/pages/AdminDashboardPage.tsx`, `AdminLayout` | Five metrics, recent bookings, upcoming capacity and sidebar navigation |
| `admin_dashboard_mobile/code.html` | Same dashboard | Metrics and panels collapse to one column |
| `admin_event_management/code.html` | `features/admin/pages/AdminEventsPage.tsx` | Responsive horizontally scrollable data table |
| `admin_event_management_mobile/code.html` | Same management page | Mobile overflow table with compact actions |

## Design tokens preserved
- Background: `#F7FAF8`
- Primary emerald: `#005230`
- Secondary emerald: `#146C43`
- Marigold accent: `#E59F1A`
- Display: Space Grotesk
- Body: Instrument Sans
- Codes and numeric data: Space Mono
- Tonal surfaces, fine outlines, 4px/8px spacing scale, 16px/24px rounded surfaces.
- Reduced-motion preferences are respected globally.

The React pages share responsive component implementations rather than maintaining two copies of the business UI for desktop and mobile. This avoids desktop/mobile feature drift while retaining separate Stitch exports as visual references.
