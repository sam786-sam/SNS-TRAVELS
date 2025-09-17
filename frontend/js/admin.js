// This file controls the logic for the admin dashboard page.

document.addEventListener('DOMContentLoaded', () => {
    // First, ensure the user is an admin. If not, redirect them.
    // This is a crucial security step.
    if (window.SNS && window.SNS.checkAdmin) {
        window.SNS.checkAdmin();
    } else {
        console.error("Fatal Error: common.js or checkAdmin function is not loaded.");
        // Fallback in case common.js fails to load
        if(!localStorage.getItem('user') || JSON.parse(localStorage.getItem('user')).role !== 'admin') {
            window.location.href = '/login.html';
        }
    }

    const { $, apiGet, fmtMoney, logout } = window.SNS;

    // Function to fetch stats from the backend and update the dashboard.
    async function loadDashboardStats() {
        try {
            // Call the /api/admin/dashboard endpoint.
            const stats = await apiGet('/admin/dashboard');

            // Find the KPI elements in the HTML and update their content.
            $('#kpiUsers').textContent = stats.total_users || 0;
            $('#kpiVehicles').textContent = stats.total_vehicles || 0;
            $('#kpiBookings').textContent = stats.total_bookings || 0;
            
            // Use the fmtMoney helper to format the revenue nicely.
            $('#kpiRevenue').textContent = fmtMoney(stats.total_revenue || 0);

        } catch (error) {
            console.error('Failed to load dashboard stats:', error);
            // Display an error on the dashboard if the API call fails.
            $('.kpis').innerHTML = `<p style="color: var(--danger);">Could not load dashboard data: ${error.message}</p>`;
        }
    }

    // Attach the logout function to the logout button in the sidebar.
    const logoutButton = $('#logoutBtn');
    if (logoutButton) {
        logoutButton.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                logout();
            }
        });
    }

    // Initial call to load the dashboard data when the page loads.
    loadDashboardStats();
});