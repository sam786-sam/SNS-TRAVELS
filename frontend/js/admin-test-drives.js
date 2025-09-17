// frontend/js/admin-test-drives.js (Full Corrected Code)

document.addEventListener('DOMContentLoaded', () => {
    window.SNS.checkAdmin();
    
    const { $, apiGet, apiPatch, toast } = window.SNS;
    const container = $('#testDriveTableContainer');

    async function init() {
        try {
            const testDrives = await apiGet('/bookings/test-drives');
            renderTable(testDrives);
        } catch (error) {
            container.innerHTML = `<p style="color:red;">Failed to load test drives: ${error.message}</p>`;
        }
    }

    function renderTable(data) {
        if (!container) return;
        if (data.length === 0) {
            container.innerHTML = '<p>No test drive requests found.</p>';
            return;
        }
        const statusOptions = ['pending', 'confirmed', 'completed', 'cancelled'];
        container.innerHTML = `
            <table class="table" id="testDriveTable">
                <thead>
                    <tr>
                        <th>Customer</th>
                        <th>Phone</th>
                        <th>Vehicle</th>
                        <th>Requested Time</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(d => `
                        <tr>
                            <td>${d.user_name || 'N/A'}</td>
                            <td>${d.user_phone || 'N/A'}</td>
                            <td>${d.vehicle_title || 'N/A'}</td>
                            <td>${d.test_drive_datetime ? new Date(d.test_drive_datetime).toLocaleString() : 'N/A'}</td>
                            <td><span class="badge status-${d.status}">${d.status}</span></td>
                            <td>
                                <select class="status-select" data-id="${d.booking_id}">
                                    <!-- --- THIS IS THE FIX: Changed 'b.status' to the correct 'd.status' --- -->
                                    ${statusOptions.map(s => `<option value="${s}" ${d.status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join('')}
                                </select>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>`;
    }

    container.addEventListener('change', async e => {
        if (!e.target.matches('.status-select')) return;
        const id = e.target.dataset.id;
        const status = e.target.value;
        if (!status) return;
        try {
            await apiPatch(`/bookings/${id}/status`, { status });
            toast('Status updated!');
            const badge = e.target.closest('tr').querySelector('.badge');
            badge.className = `badge status-${status}`;
            badge.textContent = status;
        } catch (err) {
            toast(`Error: ${err.message}`, 'error');
        }
    });

    init();
});