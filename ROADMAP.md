# Roadmap

Suggested next steps, roughly ordered so each stage unblocks the next
rather than by "importance." Treat this as a menu, not a checklist --
pick whatever teaches you the thing you want to practice next.

## 1. Solidify what already exists

Before adding features, it's worth hardening the base:

- **Automated tests.** Nothing here has a single test yet. Start with
  Django's `APITestCase` for the order-placement logic in
  `store/serializers.py` (it has the most interesting behavior: stock
  validation, price snapshotting, the atomic transaction) and React
  Testing Library for `CartContext`. This is the highest-leverage next
  step -- everything below gets safer to build once you have tests to
  catch regressions.
- **Environment variables.** Move `SECRET_KEY` and `DEBUG` out of
  `settings.py` and into a `.env` file (via `django-environ` or
  `python-dotenv`), even while still running locally. It's the habit that
  makes the "Hardening for real deployment" section below trivial later.
- **Error boundaries / 404 pages** in React for bad routes and failed
  fetches beyond the inline `error` states already there.

## 2. Round out the store itself

- **Product categories/tags** and a filter UI -- the natural next feature
  once you're comfortable with the Product model and API.
- **Product search.** Django's `SearchVector` (Postgres-only) or simple
  `icontains` filtering to start.
- **Product images via `ImageField`** instead of a plain URL string, with
  Django serving them from `MEDIA_ROOT` in development. This is a good
  forcing function to learn Django's static/media file handling.
- **Order history page.** Requires either user accounts (#3) or a
  "look up my order by email + order number" flow that doesn't need login.
- **Quantity/stock edge cases**: what happens when two browser tabs add the
  last unit of a low-stock item to their carts at the same time? Good
  exercise for understanding the `select_for_update()` call already in
  `serializers.py`.

## 3. Add real user accounts

- Swap the "type your name and email at checkout" flow for actual
  registration/login, using Django's built-in `auth` app plus a token or
  session-based auth scheme on the API side (`djangorestframework-simplejwt`
  is a common choice).
- Tie `Order` to a `User` via foreign key instead of freeform name/email
  fields.
- Add an order history page gated behind login.
- This is a good point to introduce a proper "protected route" pattern in
  React Router.

## 4. Payments (still test-mode / local)

- Integrate a payment provider's **sandbox/test mode** (Stripe's test keys
  are the most common choice and free to use). This does *not* require
  deploying anywhere -- Stripe's test mode works fine against
  `localhost`.
- This is where `Order.is_paid` stops being "always True" and starts
  reflecting a real payment webhook/callback.

## 5. State management growth

The current data-fetching pattern (`useState` + `useEffect` in each page)
is fine at this scale but will get repetitive as pages grow. Consider:

- **React Query (TanStack Query)** or **SWR** for server-state (products,
  orders) -- caching, refetching, and loading/error states essentially for
  free.
- Keep `CartContext` as-is for client-only state (cart) -- that's a
  reasonable long-term split: server state via a query library, pure
  client state via Context.

## 6. Hardening for real deployment (only if you ever go beyond local)

Everything below is **irrelevant while this stays on your machine** --
skip it entirely until/unless you actually want to put this on a real
server:

- Move `SECRET_KEY` to a real secret store; set `DEBUG = False`; populate
  `ALLOWED_HOSTS`.
- Replace SQLite with Postgres -- SQLite is great for a single local user,
  but doesn't handle concurrent writes from multiple real users well.
- Add `django-cors-headers` (only needed once frontend and backend are no
  longer sharing Vite's dev proxy trick, e.g. served from different real
  domains).
- Set `DEFAULT_PERMISSION_CLASSES` in DRF back to something stricter than
  `AllowAny` once there's real auth to check against.
- Build the React app (`npm run build`) and serve the static output from a
  real web server (nginx, or Django's `whitenoise`) instead of Vite's dev
  server.
- Containerize both halves (Docker Compose) once there's a Postgres
  service to coordinate alongside Django.
- Add CI (GitHub Actions) to run the test suite from step 1 on every push.

## 7. Nice-to-have polish (any time)

- A proper design pass (currently plain hand-rolled CSS) -- try Tailwind or
  a component library once you're bored of writing raw CSS.
- Loading skeletons instead of "Loading..." text.
- Toast notifications instead of inline "Added to cart" messages.
- Pagination on the product list once the catalog grows past a page or two.
