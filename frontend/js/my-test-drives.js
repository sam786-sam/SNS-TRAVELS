// frontend/js/my-test-drives.js (Full Final Code)

document.addEventListener('DOMContentLoaded', () => {
    if (!window.SNS) return;
    const { $, apiGet } = window.SNS;
    const listContainer = $('#testDriveList');
    async function loadMyTestDrives() {
        if (!listContainer) return;
        if (!localStorage.getItem('token')) { listContainer.innerHTML = '<p class="muted">Please login.</p>'; return; }
        listContainer.innerHTML = '<p class="muted">Loading requests...</p>';
        try {
            const testDrives = await apiGet('/bookings/me/test-drives');
            if (testDrives.length > 0) {
                const tableHTML = `
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Vehicle</th>
                                <th>Scheduled Date</th>
                                <th>Status</th>
                                <th>Requested On</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${testDrives.map(td => `
                                <tr>
                                    <td>
                                        <strong>${td.vehicle_title || 'Unknown Vehicle'}</strong>
                                    </td>
                                    <td>
                                        ${td.test_drive_datetime 
                                            ? new Date(td.test_drive_datetime).toLocaleString() 
                                            : 'Not scheduled'}
                                    </td>
                                    <td>
                                        <span class="badge ${td.status === 'approved' ? 'success' : td.status === 'rejected' ? 'danger' : ''}">${td.status}</span>
                                    </td>
                                    <td>
                                        ${new Date(td.created_at).toLocaleDateString()}
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
                listContainer.innerHTML = tableHTML;
            } else {
                listContainer.innerHTML = '<p class="muted">You have no test drive requests yet.</p>';
            }
        } catch (error) {
            listContainer.innerHTML = `<p style="color:red;">Error loading test drives: ${error.message}</p>`;
        }
    }
    loadMyTestDrives();
});