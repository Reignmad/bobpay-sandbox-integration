# bobpay-sandbox-integration

A small Express app that creates BobPay sandbox payment links and handles the success, cancel, and pending callbacks.

> **Note:** Built for the BobPay sandbox environment. No real money moves.

---

## Quick Start

1. **Configure Environment Variables**
   Copy the example environment file and add your BobPay sandbox credentials:
   ```bash
   cp .env.example .env
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start the Server**
   ```bash
   npm start
   ```
   The application will be available at `http://localhost:3000`.

---

## Pages

| Route | Description |
| :--- | :--- |
| `/` | Main checkout page |
| `/payment_test.html` | Send a sandbox test payment |
| `/verify.html` | Look up and verify a transaction |
| `/test.html` | Run integration checks |

---

## Environment Variables

Configure the following variables in your `.env` file:

* `BOBPAY_API_URL` – Base URL for the BobPay Sandbox API
* `BOBPAY_BEARER_TOKEN` – Your BobPay authentication bearer token
* `BOBPAY_API_KEY` – Your BobPay API key
* `BOBPAY_PASSPHRASE` – Passphrase used for signature/hash verification
* `BOBPAY_ACCOUNT_CODE` – Your BobPay merchant/account identifier
* `PORT` – Local server port (defaults to `3000`)

---

## Security

* **Server-Side Execution:** All payment API requests and signature verifications happen exclusively on the server.
* **Credential Protection:** Sensitive keys live in `.env` (which is git-ignored) and are never exposed to the client browser.
