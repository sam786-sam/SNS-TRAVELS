// frontend/js/checkout.js (Definitive "Pay-to-Book" Version)
document.addEventListener('DOMContentLoaded', () => {
    if (!window.SNS) return;
    const { $, apiPost, apiUpload, qp, toast, fmtMoney, apiGet } = window.SNS;

    const initCheckout = async () => {
        const vehicle_id = qp('id');
        // --- THIS IS THE FIX: Hardcode the advance payment amount to 10000 ---
        const amount = 10000;
        
        if (!vehicle_id) { 
            document.body.innerHTML = '<h1>Error: Missing vehicle information.</h1>'; 
            return; 
        }

        // Fetch vehicle details to display info to the user
        try {
            const vehicle = await apiGet(`/vehicles/${vehicle_id}`);
            if (vehicle) {
                const vehicleInfo = document.createElement('div');
                vehicleInfo.innerHTML = `
                    <div style="text-align: center; margin: 20px 0; padding: 15px; background: var(--panel); border-radius: 12px;">
                        <h3>${vehicle.title}</h3>
                        <p><strong>Brand:</strong> ${vehicle.brand} | <strong>Model:</strong> ${vehicle.model}</p>
                        <p><strong>Total Price:</strong> ${fmtMoney(vehicle.price)}</p>
                    </div>
                `;
                // Insert the vehicle info into the page
                const card = document.querySelector('.card');
                if (card && card.firstChild) {
                   card.insertBefore(vehicleInfo, card.children[1]);
                }
            }
        } catch (error) {
            console.warn(`Could not load vehicle info: ${error.message}`);
        }
        
        // Display the fixed advance amount
        $('#amount').textContent = fmtMoney(amount);

        // Generate a temporary QR code for payment
        try {
            const res = await apiPost('/payments/generate-qr', { amount, note: `Advance for Vehicle #${vehicle_id}` });
            $('#upiQR').src = res.qr;
            $('#upiQR').style.display = 'block';
            $('#upiUri').textContent = res.upiUri;
            $('#qr-loading').style.display = 'none';
        } catch (e) { $('#payment-details').innerHTML = `<p style="color:red;">Failed to generate QR Code: ${e.message}</p>`; }

        // Handle the final booking creation on form submit
        $('#paymentProofForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const fileInput = $('#proof-upload');
            if (!fileInput.files.length) return toast('Please select your payment proof file.', 'error');

            const formData = new FormData();
            formData.append('paymentProof', fileInput.files[0]);
            formData.append('vehicle_id', vehicle_id);
            formData.append('amount', amount);
            formData.append('booking_type', 'purchase');

            const submitBtn = e.target.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Processing...';

            try {
                // The new endpoint that creates the booking and payment together
                const res = await apiUpload(`/bookings/create-with-payment`, formData);
                toast(res.message, 'success');
                setTimeout(() => window.location.href = '/my-bookings.html', 2000);
            } catch (err) {
                console.error('Checkout error:', err);
                let errorMessage = 'Booking failed';
                
                if (typeof err === 'string') {
                    errorMessage = err;
                } else if (err && err.message) {
                    errorMessage = err.message;
                } else if (err && err.error) {
                    errorMessage = err.error;
                } else if (err) {
                    errorMessage = String(err);
                }
                
                toast(errorMessage, 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Submit Proof & Finalize';
            }
        });
    };
    initCheckout();
});