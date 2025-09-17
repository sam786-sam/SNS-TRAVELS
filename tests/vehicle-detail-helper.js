// Helper functions extracted from vehicle-detail.js for testing
let currentVehicle = null;

export async function loadVehicleDetail() {
    if (!window.SNS) return;
    const { $, apiGet, qp } = window.SNS;
    
    const container = $('#vehicleDetailContainer');
    const vehicleId = qp('id');
    
    if (!vehicleId) { 
        container.innerHTML = '<h2>Error: No vehicle ID provided.</h2>'; 
        return; 
    }
    
    try {
        currentVehicle = await apiGet(`/vehicles/${vehicleId}`);
        if (!currentVehicle) { 
            container.innerHTML = '<h2>Error: Vehicle not found.</h2>'; 
            return; 
        }
        renderVehicleDetails(currentVehicle);
    } catch (error) {
        container.innerHTML = `<h2>Error loading vehicle: ${error.message}</h2>`;
    }
}

function renderVehicleDetails(v) {
    const { $, fmtMoney } = window.SNS;
    const container = $('#vehicleDetailContainer');
    const imageUrl = v.cover_image ? `${v.cover_image}` : '/images/placeholder.svg';
    const spec = (k, val) => `<div class="spec"><div class="k">${k}</div><div class="v">${val ?? '-'}</div></div>`;
    
    container.innerHTML = `
        <div class="vehicle-detail">
            <div class="vehicle-hero">
                <div class="vehicle-image">
                    <img src="${imageUrl}" alt="${v.title}" onerror="this.src='/images/placeholder.svg'">
                </div>
                <div class="vehicle-info">
                    <h1>${v.title}</h1>
                    <div class="price">${fmtMoney(v.price)}</div>
                    <div class="vehicle-meta">
                        <span class="badge ${v.status}">${v.status}</span>
                        <span class="category">${v.category}</span>
                        <span class="condition">${v.condition}</span>
                    </div>
                    <div class="vehicle-actions">
                        <button id="testDriveBtn" class="btn primary">Test Drive</button>
                        <button id="purchaseBtn" class="btn success">Purchase</button>
                        <button id="wishlistBtn" class="btn ghost">Add to Wishlist</button>
                    </div>
                </div>
            </div>
            
            <div class="vehicle-details">
                <div class="specs">
                    <h3>Specifications</h3>
                    <div class="specs-grid">
                        ${spec('Brand', v.brand)}
                        ${spec('Model', v.model)}
                        ${spec('Year', v.year)}
                        ${spec('Fuel Type', v.fuel_type)}
                        ${spec('Transmission', v.transmission)}
                        ${spec('Mileage', v.mileage ? v.mileage + ' km/l' : '-')}
                        ${spec('Seating', v.seating_capacity)}
                        ${spec('Color', v.color)}
                        ${v.specs ? Object.entries(v.specs).map(([k, val]) => spec(k, val)).join('') : ''}
                    </div>
                </div>
                
                ${v.description ? `
                    <div class="description">
                        <h3>Description</h3>
                        <p>${v.description}</p>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    attachActionListeners();
}

function attachActionListeners() {
    const { $, apiPost, toast } = window.SNS;
    const testDriveBtn = $('#testDriveBtn');
    const purchaseBtn = $('#purchaseBtn');
    const wishlistBtn = $('#wishlistBtn');
    const modal = $('#testDriveModal');
    const closeModal = $('#closeModal');
    
    if (testDriveBtn) {
        testDriveBtn.addEventListener('click', () => {
            modal.style.display = 'flex';
            $('#modalVehicleName').textContent = currentVehicle.title;
        });
    }
    
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }
    
    if (purchaseBtn) {
        purchaseBtn.addEventListener('click', () => {
            window.location.href = `/checkout.html?id=${currentVehicle.vehicle_id}`;
        });
    }
    
    if (wishlistBtn) {
        wishlistBtn.addEventListener('click', async () => {
            try {
                await apiPost('/wishlist/add', { vehicle_id: currentVehicle.vehicle_id });
                toast('Added to wishlist!');
            } catch (err) {
                toast(err.message, 'error');
            }
        });
    }
    
    // Test drive form handler
    const testDriveForm = $('#testDriveForm');
    if (testDriveForm) {
        testDriveForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const date = $('#testDriveDate').value;
            const time = $('#testDriveTime').value;
            
            if (!date || !time) return toast('Please select a date and time.', 'error');
            
            const submitBtn = testDriveForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting...';
            
            try {
                const res = await apiPost('/bookings', { 
                    vehicle_id: currentVehicle.vehicle_id, 
                    booking_type: 'test_drive', 
                    datetime: `${date}T${time}:00` 
                });
                
                toast(res.message, 'success');
                $('#testDriveModal').style.display = 'none';
                
                // Reset the form
                $('#testDriveDate').value = '';
                $('#testDriveTime').value = '';
                
            } catch (err) { 
                console.error('Test drive error:', err);
                let errorMessage = 'Request failed';
                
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
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Request Test Drive';
            }
        });
    }
}

export function getCurrentVehicle() {
    return currentVehicle;
}