// Mock server simulation for BobPay integration testing
// This simulates the BobPay API response for testing purposes

// Mock API endpoint that simulates BobPay's response
async function mockBobPayAPI(requestData) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Validate required fields
    if (!requestData.email || !requestData.mobile_number || !requestData.amount || !requestData.recipient_account_code) {
        throw new Error('Missing required fields: email, mobile_number, amount, or recipient_account_code');
    }

    // Verify signature if provided (for demo purposes, we'll just check it exists)
    if (!requestData.signature) {
        console.warn('Signature missing in request - in production this would cause the request to fail');
    }

    // Generate a mock payment URL based on selected payment method
    const paymentId = 'test-' + Date.now();
    const paymentMethod = requestData.payment_method || 'default';
    const mockPaymentUrl = `https://sandbox.bobpay.co.za/pay?p=${paymentId}&method=${paymentMethod}`;

    // Return different responses based on payment method for testing
    const response = {
        url: mockPaymentUrl,
        short_url: `https://short.bobpay.co.za/${paymentId.substring(0, 6)}`,
        payment_method: paymentMethod,
        recipient_account_code: requestData.recipient_account_code,
        custom_payment_id: requestData.custom_payment_id,
        message: `Payment initiated using ${paymentMethod || 'default'} method for account ${requestData.recipient_account_code || 'unknown'}`,
        status: 'pending'
    };

    return response;
}

// Intercept fetch calls to BobPay API and simulate responses
const originalFetch = window.fetch;

window.fetch = function(url, options) {
    // Check if this is a call to the BobPay API
    if (url.includes('api.sandbox.bobpay.co.za')) {
        return new Promise(async (resolve) => {
            try {
                // Parse the request body
                const requestBody = typeof options.body === 'string' ? JSON.parse(options.body) : {};
                
                // Simulate the API response
                const mockResponse = await mockBobPayAPI(requestBody);
                
                // Create a mock response object
                resolve({
                    ok: true,
                    status: 200,
                    json: async () => mockResponse,
                    text: async () => JSON.stringify(mockResponse)
                });
            } catch (error) {
                // Create an error response
                resolve({
                    ok: false,
                    status: 400,
                    json: async () => ({ error: error.message }),
                    text: async () => JSON.stringify({ error: error.message })
                });
            }
        });
    }
    
    // For non-BobPay API calls, use the original fetch
    return originalFetch(url, options);
};

console.log('Mock BobPay API server loaded. All calls to api.sandbox.bobpay.co.za will be intercepted.');