/**
 * BobPay Configuration
 * 
 * This file provides configuration for the client-side application.
 * For security, sensitive credentials are NOT included here.
 * 
 * In production, all API calls should be made through your backend server
 * which securely handles API keys and tokens.
 * 
 * To configure this application:
 * 1. Copy .env.example to .env
 * 2. Fill in your BobPay credentials in .env
 * 3. The server will use these credentials for API calls
 */

const BobPayConfig = {
    // API endpoints
    apiBaseUrl: '/api',
    
    // Account code (safe to expose - identifies your merchant account)
    accountCode: 'BBT001',
    
    // Default currency
    currency: 'ZAR',
    
    // Default amount in cents (R99.99)
    defaultAmount: 9999,
    
    // Product details
    defaultProduct: {
        name: 'Premium Wireless Headphones',
        description: 'High-quality wireless headphones with noise cancellation',
        price: 'R 99.99'
    },
    
    // URLs (will be set by server in production)
    successUrl: '/success.html',
    cancelUrl: '/cancel.html',
    notifyUrl: '/webhook'
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BobPayConfig;
}
