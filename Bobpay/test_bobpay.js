const axios = require('axios');
require('dotenv').config();

console.log('Testing BobPay API connection...\n');

const testData = {
    recipient_account_code: process.env.BOBPAY_ACCOUNT_CODE || 'BBT001',
    amount: 100,
    email: 'test@example.com',
    mobile_number: '+27821234567',
    item_name: 'Test Product',
    item_description: 'Test transaction',
    custom_payment_id: 'TEST-' + Date.now(),
    notify_url: 'https://webhook.site/test',
    success_url: 'https://example.com/success',
    pending_url: 'https://example.com/pending',
    cancel_url: 'https://example.com/cancel'
};

// Hide secrets so they are never printed to the terminal or logs
function redactValue(value) {
    const str = String(value ?? '');
    return str ? '***redacted***' : 'NOT SET';
}

function redactHeaders(headers) {
    const secretKeys = ['authorization', 'x-api-key', 'cookie'];
    const safe = {};
    for (const [key, value] of Object.entries(headers)) {
        safe[key] = secretKeys.includes(key.toLowerCase())
            ? redactValue(value)
            : value;
    }
    return safe;
}

// Try different authentication methods
const authMethods = [
    {
        name: 'Bearer Token (from .env)',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.BOBPAY_BEARER_TOKEN || 'your_token_here'}`
        }
    },
    {
        name: 'API Key (from .env)',
        headers: {
            'Content-Type': 'application/json',
            'X-API-Key': process.env.BOBPAY_API_KEY || 'your_api_key_here'
        }
    },
    {
        name: 'Basic Auth (from .env)',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Basic ' + Buffer.from(
                `${process.env.BOBPAY_API_KEY || 'your_api_key_here'}:${process.env.BOBPAY_PASSPHRASE || 'your_passphrase_here'}`
            ).toString('base64')
        }
    }
];

async function testAuth(method) {
    console.log(`\nTesting with: ${method.name}`);
    console.log('Headers (secrets hidden):', JSON.stringify(redactHeaders(method.headers), null, 2));
    
    try {
        const response = await axios.post(
            'https://api.sandbox.bobpay.co.za/payments/intents/link',
            testData,
            {
                headers: method.headers,
                timeout: 10000
            }
        );
        
        console.log('✓ SUCCESS!');
        console.log('Status:', response.status);
        console.log('Response:', JSON.stringify(response.data, null, 2));
        return { success: true, data: response.data };
        
    } catch (error) {
        console.log('✗ FAILED');
        console.log('Error:', error.message);
        
        if (error.response) {
            console.log('Status:', error.response.status);
            console.log('Response:', error.response.data);
        }
        
        return { success: false, error: error.message };
    }
}

async function runTests() {
    console.log('Testing BobPay API with different authentication methods...');
    console.log('========================================================\n');
    
    let successMethod = null;
    
    for (const method of authMethods) {
        const result = await testAuth(method);
        if (result.success) {
            successMethod = method;
            break;
        }
        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second between tests
    }
    
    console.log('\n========================================================');
    if (successMethod) {
        console.log(`✓ Found working authentication: ${successMethod.name}`);
        console.log('\nThis method works. Keep your credentials in .env (never commit them).');
        console.log('The token is intentionally not printed here.');
    } else {
        console.log('✗ No authentication method worked.');
        console.log('\nPossible issues:');
        console.log('1. API credentials are incorrect');
        console.log('2. BobPay sandbox is down');
        console.log('3. Account BBT001 is not active');
        console.log('4. IP address restrictions');
        console.log('\nContact BobPay support with these details.');
    }
}

runTests();