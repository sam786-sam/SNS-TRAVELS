// frontend/js/bookings.js (Full Final Code)

document.addEventListener('DOMContentLoaded', () => {
    if (!window.SNS) return;
    const { $, apiGet, fmtMoney } = window.SNS;
    const listContainer = $('#bookingList');
    async function loadMyBookings() {
        if (!listContainer) return;
        if (!localStorage.getItem('token')) { listContainer.innerHTML = '<p class="muted">Please login.</p>'; return; }
        listContainer.innerHTML = '<p class="muted">Loading bookings...</p>';
        try {
            const bookings = await apiGet('/bookings/me/purchases');
            if (bookings.length > 0) {
                const tableHTML = `
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Vehicle</th>
                                <th>Type</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Payment Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${bookings.map(booking => `
                                <tr>
                                    <td>
                                        <strong>${booking.vehicle_title || 'Unknown Vehicle'}</strong>
                                    </td>
                                    <td>
                                        <span class="badge ${booking.booking_type === 'purchase' ? 'success' : 'pending'}">${booking.booking_type}</span>
                                    </td>
                                    <td>
                                        ${fmtMoney(booking.amount || 0)}
                                    </td>
                                    <td>
                                        <span class="badge ${booking.status === 'confirmed' ? 'success' : booking.status === 'rejected' ? 'danger' : 'pending'}">${booking.status}</span>
                                    </td>
                                    <td>
                                        ${new Date(booking.created_at).toLocaleDateString()}
                                    </td>
                                    <td>
                                        ${booking.paid_amount ? 
                                            `<span class="badge success">Paid ${fmtMoney(booking.paid_amount)}</span>` : 
                                            '<span class="badge pending">Pending</span>'
                                        }
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
                listContainer.innerHTML = tableHTML;
            } else {
                listContainer.innerHTML = '<p class="muted">You have no bookings yet.</p>';
            }
        } catch (error) { 
            listContainer.innerHTML = `<p style="color:red;">Error loading bookings: ${error.message}</p>`; 
        }
    }
    loadMyBookings();
});