document.addEventListener('DOMContentLoaded', () => {
    window.SNS.checkAdmin();

    const { $, apiGet, apiDel, apiPatch, toast, fmtMoney } = window.SNS;
    const tableBody = $('#purchaseTableBody');
    let allPurchases = [];

    async function handleStatusChange(e) {
        if (!e.target.matches('.status-select')) return;
        const id = e.target.dataset.id;
        const status = e.target.value;
        try {
            await apiPatch(`/bookings/${id}/status`, { status });
            toast(`Booking #${id} status updated.`);
            // No need to reload, just visually confirm
        } catch (err) {
            toast(`Error updating status: ${err.message}`, 'error');
            fetchAndRender(); 
        }
    }

    async function handleDelete(e) {
        if (!e.target.matches('.delete-btn')) return;
        const id = e.target.dataset.id;
        if (!confirm(`Are you sure you want to permanently delete purchase #${id}? This cannot be undone.`)) {
            return;
        }
        try {
            await apiDel(`/bookings/${id}`);
            toast(`Purchase #${id} deleted successfully.`);
            fetchAndRender(); // Refresh the list
        } catch (err) {
            toast(`Error deleting purchase: ${err.message}`, 'error');
        }
    }

    function renderTable() {
        if (!tableBody) return;
        const statusOptions = ['pending', 'confirmed', 'completed', 'cancelled'];
        if (allPurchases.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No purchases found.</td></tr>';
            return;
        }
        tableBody.innerHTML = allPurchases.map(b => `
            <tr>
                <td>
                    <div class="vehicle-cell">
                        <img src="${b.vehicle_image || '/images/placeholder.jpg'}" alt="Vehicle" class="table-img">
                        <span>${b.vehicle_title || 'N/A'}</span>
                    </div>
                </td>
                <td>${b.user_name || 'N/A'}</td>
                <td>${b.user_phone || 'N/A'}</td>
                <td>${b.paid_amount ? fmtMoney(b.paid_amount) : '—'}</td>
                <td>
                    ${b.proof_path ? `<a href="${b.proof_path}" target="_blank" class="btn ghost">View Proof</a>` : 'No Proof'}
                </td>
                <td>
                    <select class="status-select" data-id="${b.booking_id}">
                        ${statusOptions.map(s => `<option value="${s}" ${b.status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join('')}
                    </select>
                </td>
                <td>
                    <button class="btn danger delete-btn" data-id="${b.booking_id}">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    async function fetchAndRender() {
        try {
            allPurchases = await apiGet('/bookings'); 
            renderTable();
        } catch (err) {
            if (tableBody) {
                tableBody.innerHTML = `<tr><td colspan="7" style="color:var(--danger);">Error loading purchases: ${err.message}</td></tr>`;
            }
        }
    }

    tableBody.addEventListener('change', handleStatusChange);
    tableBody.addEventListener('click', handleDelete);
    fetchAndRender();
});