
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// BobPay API Configuration from environment variables
const BOBPAY_API_URL = process.env.BOBPAY_API_URL || 'https://api.sandbox.bobpay.co.za';
const BOBPAY_BEARER_TOKEN = process.env.BOBPAY_BEARER_TOKEN;
const BOBPAY_API_KEY = process.env.BOBPAY_API_KEY;
const BOBPAY_PASSPHRASE = process.env.BOBPAY_PASSPHRASE;
const BOBPAY_ACCOUNT_CODE = process.env.BOBPAY_ACCOUNT_CODE || 'BBT001';

// Validate required credentials
if (!BOBPAY_BEARER_TOKEN) {
    console.warn('⚠️  Warning: BOBPAY_BEARER_TOKEN not set in .env file');
}

// Enable CORS for all routes
app.use(cors({
    origin: '*',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname)));

// Simple test endpoint
app.get('/test', (req, res) => {
    res.json({ 
        message: 'BobPay Server is running', 
        port: PORT,
        timestamp: new Date().toISOString(),
        status: 'connected',
        bobpay_api: 'working',
        server_url: `${req.protocol}://${req.get('host')}`
    });
});

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'BobPay Integration Server',
        port: PORT,
        time: new Date().toISOString(),
        server_url: `${req.protocol}://${req.get('host')}`
    });
});

// Route to serve the payment test page as the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'payment_test.html'));
});

// Route to serve the original checkout page
app.get('/checkout', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Endpoint to create Bob Pay payment - UPDATED WITH FIXED URLS
app.post('/create-payment', async (req, res) => {
    try {
        console.log('📦 Received payment request at:', new Date().toISOString());
        console.log('Request body:', JSON.stringify(req.body, null, 2));

        const { 
            recipient_account_code, 
            amount, 
            email, 
            mobile_number, 
            item_name, 
            item_description, 
            custom_payment_id, 
            notify_url,
            success_url,
            pending_url,
            cancel_url,
            payment_method 
        } = req.body;

        // Validate required fields
        if (!amount || !email || !mobile_number || !recipient_account_code) {
            return res.status(400).json({ 
                error: 'Missing required fields',
                details: 'amount, email, mobile_number, and recipient_account_code are required',
                received: req.body
            });
        }

        // Get the server's base URL
        const serverBaseUrl = `${req.protocol}://${req.get('host')}`;
        
        // Prepare payment data for BobPay API with PROPER URLs
        const paymentData = {
            recipient_account_code: recipient_account_code || BOBPAY_ACCOUNT_CODE,
            amount: parseFloat(amount),
            email: email,
            mobile_number: mobile_number,
            item_name: item_name || 'Premium Product',
            item_description: item_description || 'Payment for goods/services',
            custom_payment_id: custom_payment_id || `ORDER_${Date.now()}`,
            // IMPORTANT: Use full URLs that BobPay can call back to
            notify_url: `${serverBaseUrl}/webhook`, // Changed from placeholder to your local webhook
            success_url: `${serverBaseUrl}/success.html`, // Full URL
            pending_url: `${serverBaseUrl}/pending.html`, // Full URL
            cancel_url: `${serverBaseUrl}/cancel.html` // Full URL
        };

        console.log('🚀 Sending to BobPay API with URLs:');
        console.log('Success URL:', paymentData.success_url);
        console.log('Cancel URL:', paymentData.cancel_url);
        console.log('Notify URL:', paymentData.notify_url);
        console.log('Full data:', JSON.stringify(paymentData, null, 2));

        // Call Bob Pay API with the Bearer token from environment variables
        const response = await axios.post(
            `${BOBPAY_API_URL}/payments/intents/link`,
            paymentData,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${BOBPAY_BEARER_TOKEN}`
                },
                timeout: 30000
            }
        );

        console.log('✅ BobPay API Response:', JSON.stringify(response.data, null, 2));
        
        // Return the successful response to the client
        res.json({
            success: true,
            ...response.data,
            server_timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('❌ Error creating payment:', error.message);
        
        let errorDetails = {
            error: 'Failed to create payment',
            message: error.message,
            timestamp: new Date().toISOString(),
            tip: 'Check that callback URLs are valid full URLs (http:// or https://)'
        };

        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
            
            errorDetails.bobpay_status = error.response.status;
            errorDetails.bobpay_response = error.response.data;
        } else if (error.request) {
            errorDetails.details = 'No response from BobPay API - check network connection';
        }

        res.status(500).json(errorDetails);
    }
});

// Webhook endpoint to receive payment notifications
app.post('/webhook', express.raw({type: 'application/json'}), (req, res) => {
    try {
        console.log('🔔 Webhook received at:', new Date().toISOString());
        const webhookData = JSON.parse(req.body.toString());
        
        console.log('Webhook data:', JSON.stringify(webhookData, null, 2));
        
        // Process payment status update here
        // In production: update database, send email, etc.
        
        res.status(200).json({ 
            status: 'received',
            timestamp: new Date().toISOString(),
            payment_id: webhookData.custom_payment_id || 'unknown',
            note: 'Webhook processed successfully'
        });
    } catch (error) {
        console.error('❌ Error processing webhook:', error);
        res.status(200).json({ 
            status: 'received_with_errors',
            error: error.message 
        });
    }
});

// Create a simple pending.html page if it doesn't exist
app.get('/pending.html', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Payment Pending - BobPay</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0;
                    padding: 20px;
                }
                .container {
                    max-width: 500px;
                    width: 100%;
                    background: white;
                    border-radius: 12px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
                    padding: 40px;
                    text-align: center;
                }
                .pending-icon {
                    width: 80px;
                    height: 80px;
                    background: #f39c12;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 20px;
                }
                .pending-icon::after {
                    content: "⏳";
                    color: white;
                    font-size: 40px;
                }
                h1 {
                    color: #f39c12;
                    margin-bottom: 15px;
                }
                p {
                    color: #7f8c8d;
                    line-height: 1.6;
                    margin-bottom: 20px;
                }
                .btn {
                    display: inline-block;
                    padding: 12px 30px;
                    background: #3498db;
                    color: white;
                    text-decoration: none;
                    border-radius: 6px;
                    font-weight: 600;
                    transition: background-color 0.3s;
                }
                .btn:hover {
                    background: #2980b9;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="pending-icon"></div>
                <h1>Payment Pending</h1>
                <p>Your payment is being processed. This may take a few moments.</p>
                <p>You will be notified once the payment is complete.</p>
                <p><small>Payment ID: ${req.query.payment_id || 'N/A'}</small></p>
                <a href="/" class="btn">Return to Home</a>
            </div>
        </body>
        </html>
    `);
});

// Catch-all route for debugging
app.use((req, res, next) => {
    console.log(`🌐 ${req.method} ${req.url} at ${new Date().toISOString()}`);
    next();
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('🔥 Server error:', err.stack);
    res.status(500).json({
        error: 'Internal server error',
        message: err.message,
        path: req.url
    });
});

app.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('🎉 BobPay Integration Server Started!');
    console.log('='.repeat(60));
    console.log(`🌐 Server running at: http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`🔄 API Test: http://localhost:${PORT}/test`);
    console.log(`💳 Payment Test: http://localhost:${PORT}/`);
    console.log(`🛒 Checkout Page: http://localhost:${PORT}/checkout`);
    console.log('='.repeat(60));
    console.log('\n✅ BobPay API Configuration:');
    console.log(`   API URL: ${BOBPAY_API_URL}`);
    console.log(`   Bearer Token: ${BOBPAY_BEARER_TOKEN ? 'configured (hidden)' : 'NOT SET'}`);
    console.log(`   Account Code: ${BOBPAY_ACCOUNT_CODE}`);
    console.log('✅ Callback URLs configured:');
    console.log(`   Success: http://localhost:${PORT}/success.html`);
    console.log(`   Cancel: http://localhost:${PORT}/cancel.html`);
    console.log(`   Pending: http://localhost:${PORT}/pending.html`);
    console.log(`   Webhook: http://localhost:${PORT}/webhook`);
    if (BOBPAY_BEARER_TOKEN) {
        console.log('✅ Ready to process payments!\n');
    } else {
        console.log('⚠️  Payment processing requires BOBPAY_BEARER_TOKEN in .env\n');
    }
    console.log('='.repeat(60));
    
    // Auto-open browser
    try {
        const { exec } = require('child_process');
        const url = `http://localhost:${PORT}`;
        
        let command;
        const platform = process.platform;
        
        if (platform === 'darwin') command = `open ${url}`;
        else if (platform === 'win32') command = `start ${url}`;
        else if (platform === 'linux') command = `xdg-open ${url}`;
        
        if (command) {
            exec(command, (err) => {
                if (err) console.log(`⚠️  Please manually visit: ${url}`);
            });
        }
    } catch (e) {
        // Ignore auto-open errors
    }
});
