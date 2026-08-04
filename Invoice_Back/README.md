# InvoiceLand — Backend

Express + MySQL API for the InvoiceLand invoice generator.

## Structure

```
Invoice_Back/
├── controller/     # Request handlers (business logic)
│   ├── userController.js      # register / login / forgot-password OTP
│   ├── clientController.js    # CRUD for clients
│   └── invoiceController.js   # create / list / delete invoices
├── db/
│   └── connection.js          # MySQL connection pool
├── middleware/
│   └── protectedRouter.js     # JWT auth guard
├── model/          # Table definitions (auto-created on boot)
│   ├── userModel.js
│   ├── clientModel.js
│   └── invoiceModel.js
├── mailService/
│   └── sendMail.js            # OTP email (optional)
├── route/          # Express routers
│   ├── userRouter.js          # /users
│   ├── clientRouter.js        # /clients
│   └── invoiceRouter.js       # /invoices
└── server.js       # App entry point
```

## Setup

1. Install dependencies:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your values (a local MySQL
   database named `invoiceland` is expected by default).
3. Start the server:
   ```
   npm run dev     # with auto-reload (nodemon)
   npm start       # plain node
   ```

The server runs on `http://localhost:5000` and creates its tables
(`user`, `client`, `invoice`) automatically on startup.

## API overview

| Method | Route                                   | Auth | Description              |
|--------|-----------------------------------------|------|--------------------------|
| POST   | `/users/register`                       | no   | Register a new user      |
| POST   | `/users/login`                          | no   | Log in, returns JWT      |
| GET    | `/users/get-otp/:email`                 | no   | Send password-reset OTP  |
| POST   | `/users/verify-otp-password`            | no   | Reset password with OTP  |
| POST   | `/clients/create-client`                | yes  | Create a client          |
| GET    | `/clients/get-clients`                  | yes  | List the user's clients  |
| PUT    | `/clients/update-client`                | yes  | Update a client          |
| DELETE | `/clients/delete-client/:clientId`      | yes  | Delete a client          |
| POST   | `/invoices/create-invoice/:clientId`    | yes  | Create an invoice        |
| GET    | `/invoices/get-all-invoices/:clientId`  | yes  | List a client's invoices |
| GET    | `/invoices/get-all-invoicess`           | yes  | List all user invoices   |
| DELETE | `/invoices/delete-invoice/:invoiceId`   | yes  | Delete an invoice        |
| POST   | `/uploads`                              | yes  | Upload a file (field `file`) |
| GET    | `/uploads/:filename`                    | no   | Serve an uploaded file   |

Authenticated routes expect an `Authorization: Bearer <token>` header.

## File uploads (local, offline-friendly)

Client logos and generated invoice PDFs are stored on disk under
`Invoice_Back/uploads/` and served back from `/uploads/<filename>`. No external
service (e.g. Cloudinary) or internet connection is required. `POST /uploads`
accepts a single multipart file under the field name `file` and returns
`{ "url": "http://localhost:5000/uploads/<name>" }`.
