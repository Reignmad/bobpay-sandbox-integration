# BobPay Payment Integration
# THIS WAS DONE WITH HELP OF ARTIFICAL INTELIGENCE FOR LEARNING PURPOSES

A secure payment integration demo using the BobPay sandbox environment. This project demonstrates a full-stack payment processing solution with proper security practices.

## 🔒 Security Features

- **Environment Variables**: All sensitive credentials are stored in `.env` file (not committed to Git)
- **Server-Side API Calls**: Payment API communication happens on the backend
- **CORS Enabled**: Secure cross-origin resource sharing configuration
- **No Exposed Credentials**: API keys and tokens never exposed to client-side code

## 📁 Project Structure

```
bobpay-integration/
├── server.js           # Express.js backend server
├── config.js           # Client-side configuration (safe values)
├── index.html          # Main checkout page
├── payment_test.html   # Payment testing interface
├── script.js           # Frontend JavaScript
├── styles.css          # Styling
├── success.html        # Success callback page
├── cancel.html         # Cancellation callback page
├── verify.html         # Transaction verification page
├── test.html           # Integration tests
├── .env.example        # Environment variable template
├── .gitignore          # Git ignore rules
└── package.json        # Node.js dependencies
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy the example environment file and fill in your BobPay credentials:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# BobPay API Configuration
BOBPAY_API_URL=https://api.sandbox.bobpay.co.za
BOBPAY_BEARER_TOKEN=your_bearer_token_here
BOBPAY_API_KEY=your_api_key_here
BOBPAY_PASSPHRASE=your_passphrase_here
BOBPAY_ACCOUNT_CODE=BBT001

# Server Configuration
PORT=3000
```

### 3. Start the Server

```bash
npm start
```

The server will automatically open your browser to `http://localhost:3000`

## 🧪 Testing

### Test the Connection

```bash
node test_bobpay.js
```

### Access Different Pages

- **Main Payment Page**: http://localhost:3000/
- **Checkout Form**: http://localhost:3000/checkout
- **Payment Test**: http://localhost:3000/payment_test.html
- **Health Check**: http://localhost:3000/health
- **API Test**: http://localhost:3000/test

## 📝 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Main payment test page |
| `/checkout` | GET | Checkout form page |
| `/create-payment` | POST | Create payment link |
| `/webhook` | POST | Payment notification webhook |
| `/health` | GET | Server health check |
| `/test` | GET | API test endpoint |

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `BOBPAY_API_URL` | BobPay API base URL | `https://api.sandbox.bobpay.co.za` |
| `BOBPAY_BEARER_TOKEN` | Bearer token for API authentication | *Required* |
| `BOBPAY_API_KEY` | API key for your account | *Required* |
| `BOBPAY_PASSPHRASE` | API passphrase | *Required* |
| `BOBPAY_ACCOUNT_CODE` | Your account code | `BBT001` |
| `PORT` | Server port | `3000` |

## 🛡️ Security Best Practices

1. **Never commit `.env`**: The `.env` file is in `.gitignore` and should never be committed
2. **Use environment variables**: All credentials are loaded from environment variables
3. **Server-side API calls**: All BobPay API communication happens on the backend
4. **CORS configuration**: Properly configured for production use
5. **Input validation**: Both client and server-side validation implemented

## 📦 Features

- ✅ Secure credential management with environment variables
- ✅ Express.js backend server
- ✅ Payment link creation via BobPay API
- ✅ Webhook support for payment notifications
- ✅ Success/Cancel/Pending callback handling
- ✅ Responsive UI design
- ✅ Form validation
- ✅ Real-time payment status updates
- ✅ Auto-open browser on server start

## 🔍 Troubleshooting

### Server won't start
- Ensure port 3000 is not in use
- Check that `.env` file exists with valid configuration
- Run `npm install` to ensure all dependencies are installed

### Payment creation fails
- Verify your BobPay credentials in `.env`
- Check that your BobPay account is active in sandbox
- Ensure you have internet connectivity
- Check server console for detailed error messages

### CORS errors
- The server has CORS enabled for all origins (development only)
- For production, update the CORS configuration in `server.js`

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Support

For BobPay API issues, contact BobPay support with:
- Your account code
- Transaction reference ID
- Error messages from server console

---

**Note**: This is a demo/integration project for the BobPay sandbox environment. Implement additional security measures and error handling.
