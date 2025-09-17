// This script provides the full functionality for the Admin Vehicle Management page.

document.addEventListener('DOMContentLoaded', () => {
    // Ensure the user is an admin before running any code.
    window.SNS.checkAdmin();

    // --- Global Variables & Element Selectors ---
    const { $, apiGet, apiUpload, apiDel, toast } = window.SNS;
    
    let allVehicles = []; // Local cache for the main vehicle list.
    let editingVehicleId = null; // State to track if we are adding or editing.
    let customSpecs = {}; // Store custom specifications for the vehicle being edited.

    const form = $('#vehicleForm');
    const formTitle = $('#formTitle');
    const submitBtn = $('#submitBtn');
    const cancelBtn = $('#cancelBtn');
    const vehicleTableBody = $('#vehicleTable tbody');
    const coverImagePreview = $('#coverImagePreview');
    const coverImageInput = $('#cover_image_input');
    const galleryImagesInput = $('#gallery_images_input');
    const galleryPreview = $('#galleryPreview');
    
    // Custom specifications elements
    const addSpecBtn = $('#addSpecBtn');
    const specKeyInput = $('#specKey');
    const specValueInput = $('#specValue');
    const customSpecsList = $('#customSpecsList');
    const customSpecsData = $('#customSpecsData');

    // --- Core Functions ---

    /**
     * Renders the list of vehicles into the HTML table.
     */
    function renderTable() {
        if (!vehicleTableBody) return;
        vehicleTableBody.innerHTML = allVehicles.map(v => `
            <tr>
                <td>${v.vehicle_id}</td>
                <td><img src="${v.cover_image || '/images/placeholder.jpg'}" alt="${v.title}" class="table-img"></td>
                <td>${v.title || `${v.brand} ${v.model}`}</td>
                <td>${v.price ? window.SNS.fmtMoney(v.price) : '-'}</td>
                <td><span class="badge status-${v.status}">${v.status}</span></td>
                <td>
                    <button class="btn ghost" data-id="${v.vehicle_id}">Edit</button>
                    <button class="btn danger" data-id="${v.vehicle_id}">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Clears the form inputs and resets it to "Add Vehicle" mode.
     */
    function resetForm() {
        form.reset();
        editingVehicleId = null;
        formTitle.textContent = 'Add New Vehicle';
        submitBtn.textContent = 'Add Vehicle';
        coverImagePreview.src = '/images/placeholder.jpg';
        galleryPreview.innerHTML = '';
        customSpecs = {};
        updateCustomSpecsList();
        updateCustomSpecsData();
        window.scrollTo(0, 0);
    }

    /**
     * Fetches a single vehicle's full data and populates the form for editing.
     * @param {number} id - The ID of the vehicle to edit.
     */
    async function populateFormForEdit(id) {
        try {
            // --- THIS IS THE CRITICAL FIX ---
            // Fetch the complete vehicle data, including specs, directly from the API.
            const vehicle = await apiGet(`/vehicles/${id}`);
            if (!vehicle) return toast('Vehicle not found.', 'error');

            resetForm(); // Clear the form first.
            editingVehicleId = id;
            formTitle.textContent = `Editing Vehicle #${id}`;
            submitBtn.textContent = 'Update Vehicle';

            // Fill each form field with the vehicle's data.
            for (const key in vehicle) {
                // Exclude the 'specs' and 'gallery' objects from this generic loop.
                if (key !== 'specs' && key !== 'gallery' && form.elements[key]) {
                    form.elements[key].value = vehicle[key];
                }
            }
            
            // Load custom specifications if they exist.
            // Handle cases where specs might be null, undefined, or a string
            if (vehicle.specs) {
                if (typeof vehicle.specs === 'string') {
                    try {
                        customSpecs = JSON.parse(vehicle.specs);
                    } catch (e) {
                        console.error('Error parsing vehicle specs:', e);
                        customSpecs = {};
                    }
                } else if (typeof vehicle.specs === 'object') {
                    customSpecs = { ...vehicle.specs }; // Create a copy to avoid reference issues
                } else {
                    customSpecs = {};
                }
            } else {
                customSpecs = {};
            }
            
            updateCustomSpecsList();
            updateCustomSpecsData(); // This correctly sets the hidden input's JSON string value.
            
            coverImagePreview.src = vehicle.cover_image || '/images/placeholder.jpg';
            window.scrollTo(0, 0);
        } catch (err) {
            toast(`Error fetching vehicle data: ${err.message}`, 'error');
        }
    }

    /**
     * Handles the form submission for both adding and updating vehicles.
     * @param {Event} e - The form submission event.
     */
    async function handleSubmit(e) {
        e.preventDefault();
        const title = form.elements.title.value;
        const brand = form.elements.brand.value;
        const price = form.elements.price.value;

        if (!title.trim() || !brand.trim() || !price) {
            return toast('Title, Brand, and Price are required fields.', 'error');
        }

        // Ensure custom specifications are updated before creating FormData
        updateCustomSpecsData();
        
        const formData = new FormData(form);
        
        // Explicitly set the specs data to ensure it's included
        const specsData = JSON.stringify(customSpecs);
        formData.set('specs', specsData);
        
        const url = editingVehicleId ? `/vehicles/${editingVehicleId}` : '/vehicles';
        const method = editingVehicleId ? 'PUT' : 'POST';
        
        console.log('Submitting vehicle with custom specs:', customSpecs);
        console.log('FormData specs value:', specsData);
        console.log('Method:', method, 'URL:', url);

        try {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Saving...';
            
            await apiUpload(url, formData, method);
            toast(`Vehicle ${editingVehicleId ? 'updated' : 'created'} successfully!`);
            
            resetForm();
            await fetchAndRenderVehicles();
        } catch (err) {
            toast(`Error: ${err.message}`, 'error');
        } finally {
            submitBtn.disabled = false;
        }
    }

    /**
     * Handles the deletion of a vehicle.
     * @param {number} id - The ID of the vehicle to delete.
     */
    async function handleDelete(id) {
        if (!confirm(`Are you sure you want to permanently delete vehicle #${id}?`)) return;
        try {
            await apiDel(`/vehicles/${id}`);
            toast(`Vehicle #${id} deleted.`);
            await fetchAndRenderVehicles();
        } catch (err) {
            toast(`Error: ${err.message}`, 'error');
        }
    }

    /**
     * Fetches all vehicles from the API and triggers the table render.
     */
    async function fetchAndRenderVehicles() {
        try {
            allVehicles = await apiGet('/vehicles?limit=500');
            renderTable();
        } catch (err) {
            toast('Failed to load vehicles: ' + err.message, 'error');
        }
    }

    /**
     * Custom Specifications Functions
     */
    function addCustomSpec() {
        const key = specKeyInput?.value.trim();
        const value = specValueInput?.value.trim();
        if (!key || !value) return toast('Please enter both name and value', 'error');
        if (customSpecs[key]) return toast('Specification already exists.', 'error');
        
        customSpecs[key] = value;
        console.log('Added custom spec:', key, '=', value, 'All specs:', customSpecs);
        updateCustomSpecsList();
        updateCustomSpecsData();
        specKeyInput.value = '';
        specValueInput.value = '';
    }
    
    function removeCustomSpec(key) {
        delete customSpecs[key];
        console.log('Removed custom spec:', key, 'Remaining specs:', customSpecs);
        updateCustomSpecsList();
        updateCustomSpecsData();
    }
    
    function updateCustomSpecsList() {
        if (!customSpecsList) return;
        customSpecsList.innerHTML = Object.entries(customSpecs)
            .map(([key, value]) => `
                <div class="custom-spec-item">
                    <span><strong>${key}:</strong> ${value}</span>
                    <button type="button" class="btn ghost small" onclick="removeCustomSpec('${key}')">Remove</button>
                </div>
            `).join('');
    }
    
    function updateCustomSpecsData() {
        if (customSpecsData) {
            customSpecsData.value = JSON.stringify(customSpecs);
            console.log('Updated custom specs data:', customSpecsData.value);
        } else {
            console.error('customSpecsData element not found!');
        }
    }

    // --- Event Listeners Setup ---

    form.addEventListener('submit', handleSubmit);
    cancelBtn.addEventListener('click', resetForm);
    
    if (addSpecBtn) addSpecBtn.addEventListener('click', addCustomSpec);
    
    [specKeyInput, specValueInput].forEach(input => {
        if (input) input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); addCustomSpec(); }
        });
    });
    
    window.removeCustomSpec = removeCustomSpec;

    // Use event delegation for the Edit and Delete buttons.
    vehicleTableBody.addEventListener('click', (e) => {
        const target = e.target;
        const id = parseInt(target.dataset.id, 10);
        if (!id) return;

        if (target.matches('.btn.ghost')) {
            populateFormForEdit(id);
        } else if (target.matches('.btn.danger')) {
            handleDelete(id);
        }
    });

    coverImageInput.addEventListener('change', (e) => {
        if (e.target.files[0]) coverImagePreview.src = URL.createObjectURL(e.target.files[0]);
    });

    galleryImagesInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        galleryPreview.innerHTML = files.map((file, index) => `
            <div class="gallery-preview-item">
                <img src="${URL.createObjectURL(file)}" alt="Gallery preview ${index + 1}">
            </div>`).join('');
    });

    // --- Initial Load ---
    fetchAndRenderVehicles();
});