document.addEventListener('DOMContentLoaded', () => {
    if (!window.SNS) return;
    const { $, apiGet, apiPost, fmtMoney, qp, toast } = window.SNS;
    let currentVehicle = null;
    
    async function init() {
        const container = $('#vehicleDetailContainer');
        const vehicleId = qp('id');
        if (!vehicleId) { container.innerHTML = '<h2>Error: No vehicle ID provided.</h2>'; return; }
        try {
            currentVehicle = await apiGet(`/vehicles/${vehicleId}`);
            if (!currentVehicle) { container.innerHTML = '<h2>Error: Vehicle not found.</h2>'; return; }
            renderVehicleDetails(currentVehicle);
        } catch (error) {
            container.innerHTML = `<h2>Error loading vehicle: ${error.message}</h2>`;
        }
    }
    
    function attachActionListeners() {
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
                const advancePayment = 10000;
                window.location.href = `/checkout.html?id=${currentVehicle.vehicle_id}&advance=${advancePayment}`;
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
                    const res = await apiPost('/bookings', { vehicle_id: currentVehicle.vehicle_id, booking_type: 'test_drive', datetime: `${date}T${time}:00` });
                    toast(res.message, 'success');
                    $('#testDriveModal').style.display = 'none';
                    testDriveForm.reset();
                } catch (err) { 
                    toast(err.error || err.message, 'error'); 
                } finally {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Request Test Drive';
                }
            });
        }
    }

    function renderVehicleDetails(v) {
        const container = $('#vehicleDetailContainer');
        const spec = (k, val) => `<div class="spec"><div class="k">${k}</div><div class="v">${val ?? '-'}</div></div>`;
        
        const images = [
            ...(v.cover_image ? [v.cover_image] : []),
            ...(v.gallery?.map(img => img.image_path) || [])
        ];
        
        if (images.length === 0) images.push('/images/placeholder.svg');
        
        container.innerHTML = `
            <div class="vehicle-detail">
                <div class="vehicle-hero">
                    <div class="vehicle-image-carousel">
                        <div class="carousel-container">
                            <div class="carousel-track" id="carouselTrack">
                                ${images.map((img, index) => `
                                    <div class="carousel-slide" data-slide="${index}"><img src="${img}" alt="${v.title}"></div>
                                `).join('')}
                            </div>
                            ${images.length > 1 ? `
                                <button class="carousel-btn carousel-prev" id="carouselPrev">‹</button>
                                <button class="carousel-btn carousel-next" id="carouselNext">›</button>
                                <div class="carousel-counter"><span id="currentSlide">1</span> / ${images.length}</div>
                            ` : ''}
                        </div>
                    </div>
                    <div class="vehicle-info">
                        <h1>${v.title}</h1>
                        <div class="price">${fmtMoney(v.price)}</div>
                        <div class="vehicle-meta">
                            <span class="badge">${v.status}</span>
                            <span>${v.category}</span>
                            <span>${v.condition}</span>
                        </div>
                        <div class="vehicle-actions">
                            <button id="testDriveBtn" class="btn primary">Test Drive</button>
                            <button id="purchaseBtn" class="btn success">Advance Payment</button>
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
                            
                            <!-- --- THIS IS THE FIX: This code now correctly renders all custom specs --- -->
                            ${v.specs && typeof v.specs === 'object' 
                                ? Object.entries(v.specs).map(([key, value]) => spec(key, value)).join('') 
                                : ''
                            }
                        </div>
                    </div>
                    
                    ${v.description ? `<div class="description"><h3>Description</h3><p>${v.description}</p></div>` : ''}
                </div>
            </div>
        `;
        
        initializeCarousel(images.length);
        attachActionListeners();
    }
    
    function initializeCarousel(totalImages) {
        if (totalImages <= 1) return;
        let currentSlide = 0;
        const track = $('#carouselTrack');
        const updateCarousel = () => {
            track.style.transform = `translateX(-${currentSlide * 100}%)`;
            $('#currentSlide').textContent = currentSlide + 1;
        };
        $('#carouselNext')?.addEventListener('click', () => {
            currentSlide = (currentSlide + 1) % totalImages;
            updateCarousel();
        });
        $('#carouselPrev')?.addEventListener('click', () => {
            currentSlide = (currentSlide - 1 + totalImages) % totalImages;
            updateCarousel();
        });
        updateCarousel();
    }
    
    init();
});