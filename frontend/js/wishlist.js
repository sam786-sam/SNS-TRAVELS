// frontend/js/wishlist.js (Final Version)
document.addEventListener('DOMContentLoaded', () => {
    if (!window.SNS) return;
    const { $, apiGet, apiDel, fmtMoney, toast } = window.SNS;
    const BACKEND_URL = 'http://localhost:5000';
    const grid = $('#wishlistGrid');

    async function loadWishlist() {
        if (!grid) return;
        if (!localStorage.getItem('token')) { grid.innerHTML = '<p class="muted">Please <a href="/login.html">login</a> to view your wishlist.</p>'; return; }
        grid.innerHTML = '<p class="muted">Loading wishlist...</p>';
        try {
            const vehicles = await apiGet('/wishlist');
            grid.innerHTML = vehicles.length > 0 ? vehicles.map(renderCard).join('') : '<p class="muted">Your wishlist is empty.</p>';
        } catch (error) { grid.innerHTML = `<p style="color:red;">Error: ${error.message}</p>`; }
    }
    function renderCard(v) {
        const imageUrl = v.cover_image ? `${BACKEND_URL}${v.cover_image}` : '/images/placeholder.jpg';
        return `<div class="card"><img class="card-img" src="${imageUrl}"><div class="card-body"><h3>${v.title}</h3><div class="card-price" style="margin-top:auto;"><strong>${fmtMoney(v.price)}</strong><div><a href="/vehicle-detail.html?id=${v.vehicle_id}" class="btn ghost">View</a><button class="btn danger" data-id="${v.vehicle_id}">Remove</button></div></div></div></div>`;
    }
    grid.addEventListener('click', async e => {
        if (e.target.matches('.btn.danger')) {
            await apiDel(`/wishlist/${e.target.dataset.id}`);
            toast('Removed from wishlist.');
            loadWishlist();
        }
    });
    loadWishlist();
});