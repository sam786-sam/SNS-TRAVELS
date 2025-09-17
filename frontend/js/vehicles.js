// frontend/js/vehicles.js (Final Version)
document.addEventListener('DOMContentLoaded', () => {
    if (!window.SNS) return;
    const { $, apiGet, fmtMoney } = window.SNS;
    const BACKEND_URL = 'http://localhost:5000';

    const loadVehicles = async () => {
        const grid = $('#catalogGrid');
        if (!grid) return;
        grid.innerHTML = '<p class="muted">Loading...</p>';
        const params = new URLSearchParams({ status: 'available' });
        const cond = $('#f_condition').value; if (cond !== 'all') params.set('condition', cond);
        const cat = $('#f_category').value; if (cat !== 'all') params.set('category', cat);
        const fuel = $('#f_fuel').value; if (fuel !== 'all') params.set('fuel_type', fuel);
        try {
            const data = await apiGet(`/vehicles?${params.toString()}`);
            grid.innerHTML = data.length > 0 ? data.map(renderCard).join('') : '<p class="muted">No vehicles match.</p>';
        } catch (error) { grid.innerHTML = `<p style="color:red;">Error: ${error.message}</p>`; }
    };
    const renderCard = (v) => `<a class="card" href="/vehicle-detail.html?id=${v.vehicle_id}"><img class="card-img" src="${v.cover_image ? `${BACKEND_URL}${v.cover_image}` : '/images/placeholder.svg'}"><div class="card-body"><div class="card-title">${v.title}</div><div class="card-price"><strong>${fmtMoney(v.price)}</strong></div></div></a>`;
    ['#f_condition', '#f_category', '#f_fuel'].forEach(id => { const el = $(id); if(el) el.addEventListener('change', loadVehicles); });
    const resetBtn = $('#resetFilters');
    if (resetBtn) resetBtn.addEventListener('click', () => {
        ['#f_condition', '#f_category', '#f_fuel'].forEach(id => $(id).value = 'all');
        loadVehicles();
    });
    loadVehicles();
});