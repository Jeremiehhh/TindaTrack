# TindaTrack Backend

**TindaTrack** is a Sari-Sari Store Inventory and Sales System. It helps small store owners record sales, track stock, keep track of customer debts (*utang*), and see daily and monthly sales reports, all in one place, so they no longer need a notebook.

This repository is the **backend REST API** for the ITEC 116 Final Project (Systems Integration Backend Prototype).

## Features

- **Login with JWT.** Each user has a role: **Owner** or **Cashier**.
- **Products.** Full CRUD, with pagination and a low-stock filter.
- **Customers.** Full CRUD, a name search, and the list of a customer's utang.
- **Sales.** Recording a sale checks the stock, computes the total, lowers the stock, and creates an utang record when the customer pays later. All of this happens in one database transaction.
- **Utang.** Record payments (the status changes to Paid automatically) and send SMS reminders.
- **Reports.** Daily and monthly sales totals and top-selling products.
- **Low-stock alerts.** An email alert goes to the owner after a sale.

The email and SMS services from the system architecture are stubbed: messages are written to the server log.

## Tech Stack

| Component | Technology |
|---|---|
| Backend framework | NestJS 12 (TypeScript) |
| ORM | TypeORM |
| Database | MySQL (tested on XAMPP MySQL/MariaDB) |
| Authentication | JWT (`@nestjs/jwt`) + bcrypt password hashing |
| Validation | class-validator / class-transformer |
| API testing | Postman |

## Architecture

```
Client (Postman)
   -> Controller  (route + DTO validation)
   -> Service     (business logic)
   -> Repository  (TypeORM entity)
   -> MySQL database
```

Two global guards run on every request:

1. `JwtAuthGuard` returns **401** when the token is missing or invalid.
2. `RolesGuard` returns **403** when the user's role is not allowed.

Every error has the same JSON format:

```json
{ "success": false, "statusCode": 404, "message": "Product not found.",
  "errors": ["No product exists with ID 999."], "timestamp": "2026-10-24T09:30:00.000Z" }
```

## Database

There are six tables. Each one is a TypeORM entity:

| Table | Relationships |
|---|---|
| `users` | 1:M `sales` |
| `products` | 1:M `sale_items` |
| `customers` | 1:M `sales`, 1:M `utang` |
| `sales` | M:1 `users`, M:1 `customers` (optional), 1:M `sale_items`, 1:1 `utang` |
| `sale_items` | Links `sales` and `products` (M:N) |
| `utang` | M:1 `customers`, 1:1 `sales` |

The database also enforces CHECK constraints, for example `price > 0`, `stockQty >= 0`, and `role IN ('Owner','Cashier')`.

## Running It Locally

### Requirements

- Node.js 20.12 or newer
- MySQL 8, or XAMPP (MySQL/MariaDB) running on port 3306

### Steps

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Create your `.env` file and edit the values (database login, JWT secret, and demo passwords):

   ```bash
   cp .env.example .env
   ```

3. Create an empty database, for example in phpMyAdmin:

   ```sql
   CREATE DATABASE tindatrack_db;
   ```

4. Create the tables and the demo data. This adds an Owner and a Cashier account, 10 products, and 3 customers:

   ```bash
   npm run seed
   ```

5. Start the API:

   ```bash
   npm run start:dev
   ```

The API runs at **http://localhost:3000/api/v1**.

To start again from an empty database, run `npm run seed:fresh`. Instead of seeding, you can also import `database/tindatrack_db.sql` in phpMyAdmin.

The demo logins are the `SEED_OWNER_*` and `SEED_CASHIER_*` values in your `.env`.

### Testing with Postman

1. Import `postman/TindaTrack.postman_collection.json` into Postman.
2. In the collection's **Variables** tab, set `ownerPassword` and `cashierPassword` to the passwords in your `.env`.
3. Run **Login (Owner)** and **Login (Cashier)**. The tokens are saved automatically.
4. Run the other folders, or run the whole collection with the Collection Runner.

## API Endpoints

The base URL is `/api/v1`. Every route except the first two needs the header `Authorization: Bearer <token>`.

| # | Method | Endpoint | Description | Access |
|---|---|---|---|---|
| 1 | GET | `/` | API health check | Public |
| 2 | POST | `/auth/login` | Log in and get a JWT | Public |
| 3 | POST | `/auth/register` | Create an Owner or Cashier account | Owner |
| 4 | GET | `/auth/profile` | Current user's account | Logged in |
| 5 | GET | `/users` | List all users | Owner |
| 6 | GET | `/users/:id` | One user | Owner |
| 7 | PATCH | `/users/:id` | Update a user | Owner |
| 8 | DELETE | `/users/:id` | Delete a user | Owner |
| 9 | GET | `/products?page=&limit=&lowStock=` | List products | Logged in |
| 10 | GET | `/products/:id` | One product | Logged in |
| 11 | POST | `/products` | Add a product | Owner |
| 12 | PATCH | `/products/:id` | Update a product | Owner |
| 13 | DELETE | `/products/:id` | Delete a product | Owner |
| 14 | GET | `/customers?page=&limit=&search=` | List customers | Logged in |
| 15 | GET | `/customers/:id` | One customer | Logged in |
| 16 | GET | `/customers/:id/utang` | A customer's utang records | Logged in |
| 17 | POST | `/customers` | Add a customer | Logged in |
| 18 | PATCH | `/customers/:id` | Update a customer | Logged in |
| 19 | DELETE | `/customers/:id` | Delete a customer | Owner |
| 20 | GET | `/sales?date=&paymentType=&customerId=` | List sales | Logged in |
| 21 | GET | `/sales/:id` | One sale with its items | Logged in |
| 22 | GET | `/sales/:id/items` | Items of one sale | Logged in |
| 23 | POST | `/sales` | Record a sale | Logged in |
| 24 | DELETE | `/sales/:id` | Void a sale and restore its stock | Owner |
| 25 | GET | `/utang?status=&customerId=` | List utang records | Logged in |
| 26 | GET | `/utang/:id` | One utang record | Logged in |
| 27 | PATCH | `/utang/:id` | Record a payment | Logged in |
| 28 | POST | `/utang/:id/reminders` | Send an SMS reminder | Logged in |
| 29 | GET | `/reports/daily?date=` | Daily sales report | Owner |
| 30 | GET | `/reports/monthly?month=` | Monthly sales report | Owner |

### Example: record a sale

`POST /api/v1/sales`

```json
{ "customerId": 1, "paymentType": "Utang", "dueDate": "2026-12-15",
  "items": [{ "productId": 1, "quantity": 4 }, { "productId": 2, "quantity": 3 }] }
```

The server takes `userId` from the token and computes every price and total itself. If a product does not have enough stock, the API returns **409 Not enough stock.**

### Status codes used

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | No Content (successful delete) |
| 400 | Validation error |
| 401 | Missing or invalid token |
| 403 | Role not allowed |
| 404 | Not found |
| 409 | Duplicate record, not enough stock, or record in use |

## Security

- Passwords are hashed with bcrypt and never returned in responses.
- Every route needs a valid JWT unless it is marked `@Public()`.
- Owner-only actions are protected with `@Roles(Role.Owner)`.
- All request bodies and query strings are validated. Unknown fields are rejected.
- Secrets live only in `.env`, which is listed in `.gitignore`.

## Project Structure

```
src/
  auth/           login, register, JWT and roles guards
  users/          user accounts
  products/       product CRUD
  customers/      customer CRUD
  sales/          sales and sale items (transaction, stock)
  utang/          utang payments and reminders
  reports/        daily and monthly reports
  notifications/  email/SMS stand-in service
  common/         decorators, enums, error filter, validation pipe
  database/       entity list, CHECK constraints, seeder
postman/          Postman collection
database/         SQL export
```

## Scripts

| Command | What it does |
|---|---|
| `npm run start:dev` | Start the API in watch mode |
| `npm run build` | Compile to `dist/` |
| `npm run seed` | Create the tables and demo data (only when the database is empty) |
| `npm run seed:fresh` | Drop all tables, then seed again |
| `npm run lint` | Run the linter |
| `npm test` | Run the unit tests |
