// frontend/js/home.js (Full Final Code with Slideshow)

document.addEventListener('DOMContentLoaded', () => {
    if (!window.SNS) return;
    const { $, apiGet, fmtMoney } = window.SNS;

    const sliderContainer = $('#heroSliderContent');
    const prevBtn = $('#heroPrevBtn');
    const nextBtn = $('#heroNextBtn');

    let latestVehicles = [];
    let currentIndex = 0;
    let autoplayInterval = null;

    // Function to render a single vehicle slide
    function renderSlide(vehicle) {
        if (!vehicle) {
            sliderContainer.innerHTML = '<p class="muted">No vehicles available right now.</p>';
            return;
        }

        const imageUrl = vehicle.cover_image || '/images/placeholder.svg';
        const detailUrl = `/vehicle-detail.html?id=${vehicle.vehicle_id}`;
        
        sliderContainer.innerHTML = `
            <img src="${imageUrl}" alt="${vehicle.title}" class="hero-slide-image">
            <div class="hero-slide-info">
                <h1 class="hero-slide-title">${vehicle.title}</h1>
                <div class="hero-slide-price">${fmtMoney(vehicle.price)}</div>
                <div class="hero-slide-actions">
                    <a href="${detailUrl}" class="btn primary">View Details</a>
                    <a href="${detailUrl}" class="btn ghost">Book Test Drive</a>
                </div>
            </div>
        `;
    }

    // Function to show a vehicle by its index in the array
    function showVehicle(index) {
        if (latestVehicles.length === 0) return;
        currentIndex = (index + latestVehicles.length) % latestVehicles.length;
        renderSlide(latestVehicles[currentIndex]);
    }

    // Function to start the autoplay timer
    function startAutoplay() {
        // Clear any existing timer to prevent duplicates
        stopAutoplay(); 
        autoplayInterval = setInterval(() => {
            showVehicle(currentIndex + 1);
        }, 5000); // Change slide every 5 seconds
    }

    // Function to stop the autoplay timer
    function stopAutoplay() {
        clearInterval(autoplayInterval);
    }

    // Main function to initialize the slideshow
    async function initSlideshow() {
        try {
            // Fetch the 8 latest available vehicles
            latestVehicles = await apiGet('/vehicles?status=available&limit=8');
            
            if (latestVehicles.length > 0) {
                showVehicle(0); // Show the first vehicle
                
                // Set up navigation button events
                nextBtn.addEventListener('click', () => {
                    showVehicle(currentIndex + 1);
                    // Reset autoplay timer on manual navigation
                    startAutoplay(); 
                });
                
                prevBtn.addEventListener('click', () => {
                    showVehicle(currentIndex - 1);
                    // Reset autoplay timer on manual navigation
                    startAutoplay(); 
                });

                // Start the autoplay feature
                startAutoplay();
            } else {
                renderSlide(null); // Show the "not available" message
            }
        } catch (error) {
            sliderContainer.innerHTML = `<p class="muted" style="color:red;">Error loading vehicles: ${error.message}</p>`;
        }
    }

    initSlideshow();
});