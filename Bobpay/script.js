// script.js - BobPay Payment Integration
document.addEventListener('DOMContentLoaded', function() {
    // Generate unique reference number
    const referenceInput = document.getElementById('reference');
    if (referenceInput) {
        referenceInput.value = 'ORDER-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    }

    // DOM elements
    const paymentForm = document.getElementById('bobpay-form');
    const amountInput = document.getElementById('amount');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const bobpayContainer = document.getElementById('bobpay-container');
    const payButton = paymentForm.querySelector('.pay-button');

    // Format phone number on input
    phoneInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.startsWith('27')) {
            value = '+' + value;
        } else if (value.startsWith('0') && value.length > 1) {
            value = '+27' + value.substring(1);
        }
        if (!value.startsWith('+')) {
            value = '+27' + value;
        }
        e.target.value = value;
    });

    // Form submission handler
    paymentForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        // Validate form
        if (!validateForm()) {
            return;
        }

        // Disable button and show processing
        payButton.disabled = true;
        payButton.innerHTML = '<div class="spinner"></div><span>Processing...</span>';

        try {
            // Get selected payment method
            const paymentMethod = document.querySelector('input[name="payment_method"]:checked')?.value || 'card';

            // Prepare payment data
            const paymentData = {
                recipient_account_code: document.getElementById('account_code').value,
                amount: parseFloat(document.getElementById('amount').value) / 100,
                email: emailInput.value.trim(),
                mobile_number: phoneInput.value.trim(),
                item_name: "AudioPro X1 Wireless Headphones",
                item_description: "Premium wireless headphones with ANC",
                custom_payment_id: referenceInput.value,
                payment_method: paymentMethod
            };

            console.log('Creating payment:', paymentData);

            // Call server to create payment
            const response = await fetch('/create-payment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(paymentData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || result.error || 'Payment creation failed');
            }

            // Success - show confirmation
            if (result.url) {
                showSuccessMessage(result);
                
                // Redirect after short delay
                setTimeout(() => {
                    window.location.href = result.url;
                }, 2000);
            } else {
                throw new Error('No payment URL received');
            }

        } catch (error) {
            console.error('Payment error:', error);
            showErrorMessage(error.message);
            payButton.disabled = false;
            payButton.innerHTML = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="4.5" y="8.5" width="11" height="8" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M7 8.5V6.5a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><span>Pay R 999.99</span>';
        }
    });

    // Validation function
    function validateForm() {
        clearMessages();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value.trim())) {
            showMessage('Please enter a valid email address', 'error');
            emailInput.focus();
            return false;
        }

        const phone = phoneInput.value.trim();
        if (phone.length < 10) {
            showMessage('Please enter a valid phone number', 'error');
            phoneInput.focus();
            return false;
        }

        return true;
    }

    // Show success message
    function showSuccessMessage(result) {
        bobpayContainer.innerHTML = `
            <div class="status-message success">
                <h3>Taking you to BobPay</h3>
                <p>Your payment link is ready. Redirecting now.</p>
                <p class="status-ref">Order: ${result.custom_payment_id || 'Processing'}</p>
            </div>
        `;
    }

    // Show error message
    function showErrorMessage(message) {
        bobpayContainer.innerHTML = `
            <div class="status-message error">
                <h3>That didn't go through</h3>
                <p>${message}</p>
                <button type="button" onclick="location.reload()" class="status-retry">Try again</button>
            </div>
        `;
    }

    // Show processing message
    function showProcessingMessage() {
        bobpayContainer.innerHTML = `
            <div class="status-message processing">
                <h3>Setting up your payment</h3>
                <p>Talking to BobPay now.</p>
            </div>
        `;
    }

    // Clear messages
    function clearMessages() {
        bobpayContainer.innerHTML = '';
    }

    console.log('✅ Checkout form initialized');
});
