# DeanaIRL

A bare-bones, **local-only** e-commerce practice project: a Django REST API
backend (SQLite database) and a React (Vite) frontend. No user accounts, no
real payments, no deployment target -- just enough of a real online store to
practice wiring a frontend to a backend to a database.

## Architecture

```
DeanaIRL/
├── backend/            Django project (the API + database)
│   ├── config/          project settings, root URL routing
│   ├── store/           the one Django "app": models, serializers, views
│   │   ├── models.py       Product / Order / OrderItem
│   │   ├── serializers.py  JSON <-> model conversion + order-placement logic
│   │   ├── views.py        the actual /api/... endpoints
│   │   ├── urls.py         maps URLs to views
│   │   ├── admin.py        registers models with Django's built-in admin UI
│   │   └── fixtures/       sample_products.json -- seed data for local testing
│   ├── db.sqlite3       the actual database file (gitignored -- see below)
│   └── requirements.txt
└── frontend/            React app (Vite + React Router)
    └── src/
        ├── api/client.js       fetch() wrapper for calling the Django API
        ├── context/CartContext.jsx  cart state (kept in the browser, not the DB)
        ├── components/         Navbar, ProductCard
        └── pages/              ProductList, ProductDetail, Cart, Checkout, OrderConfirmation
```

**Why this shape?** The frontend and backend are two independent processes
that only ever talk over HTTP (JSON in, JSON out) -- exactly like they would
in a real deployment, just both running on your own machine instead of on
separate servers. Every non-obvious decision (why SQLite, why no user
accounts, why the cart lives in the browser, etc.) is explained with a
comment at the point in the code where it matters, rather than repeated
here -- start in `backend/store/models.py` and `frontend/src/context/CartContext.jsx`
if you want the "why" behind the two biggest design calls.

## Prerequisites

- Python 3.10+ (this was built against 3.12)
- Node.js 18+ (this was built against Node 24)

Nothing else -- no Docker, no Postgres, no Redis. That's what "bare bones"
and "exclusively local" mean here.

## First-time setup

**Backend** (run from `backend/`):

```sh
cd backend
python -m venv .venv                    # an isolated Python environment, so
                                         # Django/DRF don't get installed
                                         # system-wide
.venv/Scripts/activate                  # Windows (PowerShell: .venv\Scripts\Activate.ps1)
# source .venv/bin/activate             # macOS/Linux

pip install -r requirements.txt

python manage.py migrate                # creates db.sqlite3 and all its tables
python manage.py loaddata sample_products  # seeds 6 sample products
python manage.py createsuperuser        # optional: lets you log into /admin/
```

**Frontend** (run from `frontend/`, in a separate terminal):

```sh
cd frontend
npm install
```

## Running it

You need **two terminals** running at the same time -- this is two separate
processes/servers, same as it would be if they were on two different
machines:

```sh
# Terminal 1
cd backend
.venv/Scripts/activate
python manage.py runserver 8000

# Terminal 2
cd frontend
npm run dev
```

Then open the URL Vite prints (usually **http://localhost:5173**). The
React app calls `/api/...`, which Vite's dev server transparently forwards
to Django on port 8000 (configured in `frontend/vite.config.js`) -- so
there's no CORS setup to worry about.

Visit **http://127.0.0.1:8000/admin/** to add/edit products by hand (needs
the `createsuperuser` step above). The sample product images come from
picsum.photos, so you'll need internet access to see the pictures --
everything else (browsing, cart, checkout) works fully offline since it's
only talking to your own machine.

## What's actually implemented

- Browse a product catalog (list + detail pages)
- Add items to a cart (persisted in the browser's `localStorage`, so it
  survives a page refresh)
- "Checkout": submit a name + email and place an order, which is stored in
  the database, decrements product stock, and snapshots the price you paid
- An order confirmation page

## What's deliberately left out

No user login, no real payment processor, no order history page, no
product search/filtering/categories, no automated tests, no production
deployment config. These are all real gaps for a real store -- they're
scoped out here on purpose to keep the first working version small. See
[ROADMAP.md](ROADMAP.md) for suggested next steps, roughly in the order
they'd unblock each other.

## Resetting the database

The database is just a file, so wiping it and starting over is one command:

```sh
cd backend
rm db.sqlite3
python manage.py migrate
python manage.py loaddata sample_products
```
