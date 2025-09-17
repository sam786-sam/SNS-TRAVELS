const { $, apiGet, fmtMoney } = window.SNS;

async function loadCatalog() {
  const params = new URLSearchParams();
  // ALWAYS search for available vehicles on the public site.
  params.set('status', 'available'); 

  const cond = $('#f_condition').value; if (cond !== 'all') params.set('condition', cond);
  const cat = $('#f_category').value; if (cat !== 'all') params.set('category', cat);
  const fuel = $('#f_fuel').value; if (fuel !== 'all') params.set('fuel_type', fuel);
  const min = $('#f_min').value; if (min) params.set('min_price', min);
  const max = $('#f_max').value; if (max) params.set('max_price', max);

  const data = await apiGet(`/vehicles?${params.toString()}`);
  $('#catalogGrid').innerHTML = data.length > 0 
    ? data.map(v => `
        <a class="card" href="/vehicle-detail.html?id=${v.vehicle_id}">
          <img class="card-img" src="${v.cover_image || '/images/placeholder.jpg'}">
          <div class="card-body">
            <div class="card-title">${v.title || (v.brand || '') + ' ' + (v.model || '')}</div>
            <div class="card-meta"><span>${v.year || '-'}</span><span>${v.fuel_type || '-'}</span></div>
            <div class="card-price"><strong>${fmtMoney(v.price)}</strong><button class="btn ghost">View</button></div>
          </div>
        </a>`).join('')
    : '<p class="muted">No vehicles match your criteria.</p>';
}

// Attach event listeners to all filter inputs
['#f_condition', '#f_category', '#f_fuel', '#f_min', '#f_max'].forEach(id => {
  $(id).addEventListener('change', loadCatalog);
  if ($(id).type === 'number') {
    $(id).addEventListener('keyup', loadCatalog);
  }
});

// Reset button functionality
$('#resetFilters').addEventListener('click', () => {
    ['#f_condition', '#f_category', '#f_fuel'].forEach(id => $(id).value = 'all');
    ['#f_min', '#f_max'].forEach(id => $(id).value = '');
    loadCatalog();
});

// Initial load of vehicles
loadCatalog();