# InvoiceLand

A full-stack invoice generator. Create clients, generate professional
PDF invoices (with UPI QR code), and manage everything from a dashboard.

- **Frontend** — React (Create React App), Ant Design + MUI
- **Backend** — Node.js, Express, MySQL (see [`Invoice_Back/`](./Invoice_Back))

## Project structure

```
invoice full/
├── public/               # CRA static files
├── src/
│   ├── assets/           # Images (logos, avatars)
│   ├── Components/        # React pages/components
│   │   ├── Landings.jsx        # Public landing page  (route: /)
│   │   ├── Login.jsx           # Login                (route: /login)
│   │   ├── RegistrationPage.jsx# Register             (route: /register)
│   │   ├── Forgot.jsx          # Forgot password      (route: /forgot)
│   │   ├── Dashboard.jsx       # Main app dashboard   (route: /dashboard)
│   │   └── Formm.jsx           # Invoice builder      (route: /new)
│   ├── App.js            # Routes
│   └── index.js          # Entry point
├── Invoice_Back/         # Express + MySQL backend (own README)
└── .env                  # REACT_APP_BACKEND_URL
```

## Running locally

You need **Node.js** and a running **MySQL** server.

### 1. Backend

```
cd Invoice_Back
npm install
# copy .env.example to .env and set your MySQL credentials
npm run dev
```

The API starts on `http://localhost:5000` and creates its tables
(`user`, `client`, `invoice`) automatically.

### 2. Frontend

From this folder (`invoice full`):

```
npm install
npm start
```

The app opens on `http://localhost:3000` and talks to the backend via
`REACT_APP_BACKEND_URL` (set in `.env`, defaults to `http://localhost:5000`).

## Notes

- **Uploads work offline.** Client logos and generated invoice PDFs are stored
  locally by the backend under `Invoice_Back/uploads/` and served from
  `/uploads/<file>` — no Cloudinary or internet connection required.
- The invoice builder lets you **upload your own payment QR / scanner image**
  (kept in the invoice/PDF), instead of a fixed auto-generated code.
- Frontend runs on port **3001** by default in this setup (port 3000 may be in
  use by another app). Adjust with `PORT=<port> npm start` if needed.
