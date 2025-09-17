// Simple debugging script for test drive functionality
// Run this in the browser console on the vehicle detail page

async function debugTestDriveFlow() {
    console.log('=== Debug Test Drive Flow ===');
    
    // Check if SNS is available
    if (!window.SNS) {
        console.error('❌ window.SNS is not available');
        return;
    }
    
    console.log('✅ window.SNS is available');
    
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    console.log('Token:', token ? 'Present' : 'Missing');
    console.log('User:', user ? JSON.parse(user) : 'Missing');
    
    if (!token) {
        console.error('❌ User is not authenticated');
        return;
    }
    
    // Check current vehicle
    const vehicleId = window.SNS.qp('id');
    console.log('Vehicle ID from URL:', vehicleId);
    
    if (!vehicleId) {
        console.error('❌ No vehicle ID in URL');
        return;
    }
    
    // Test API endpoints
    try {
        console.log('\n--- Testing API endpoints ---');
        
        // Test 1: Get vehicle details
        console.log('Testing vehicle details API...');
        const vehicle = await window.SNS.apiGet(`/vehicles/${vehicleId}`);
        console.log('✅ Vehicle details:', vehicle);
        
        // Test 2: Check existing test drives
        console.log('\nTesting get test drives API...');
        const existingTestDrives = await window.SNS.apiGet('/bookings/me/test-drives');
        console.log('✅ Existing test drives:', existingTestDrives);
        
        // Test 3: Create a test booking (with debug data)
        console.log('\nTesting create booking API...');
        const testBookingData = {
            vehicle_id: parseInt(vehicleId),
            booking_type: 'test_drive',
            datetime: '2025-01-20T10:00:00'
        };
        
        console.log('Sending booking data:', testBookingData);
        
        try {
            const bookingResult = await window.SNS.apiPost('/bookings', testBookingData);
            console.log('✅ Booking created:', bookingResult);
            
            // Test 4: Get test drives again to see if it appears
            console.log('\nChecking test drives after creation...');
            const updatedTestDrives = await window.SNS.apiGet('/bookings/me/test-drives');
            console.log('✅ Updated test drives:', updatedTestDrives);
            
        } catch (bookingError) {
            console.error('❌ Booking creation failed:', bookingError);
            
            if (bookingError.message.includes('already requested')) {
                console.log('ℹ️ This is expected if you already have a test drive for this vehicle');
            }
        }
        
    } catch (apiError) {
        console.error('❌ API Error:', apiError);
    }
    
    console.log('\n=== Debug Complete ===');
}

// Also create a function to check form elements
function debugFormElements() {
    console.log('=== Debug Form Elements ===');
    
    const form = document.getElementById('testDriveForm');
    const dateInput = document.getElementById('testDriveDate');
    const timeInput = document.getElementById('testDriveTime');
    const modal = document.getElementById('testDriveModal');
    
    console.log('Form element:', form ? '✅ Found' : '❌ Missing');
    console.log('Date input:', dateInput ? '✅ Found' : '❌ Missing');
    console.log('Time input:', timeInput ? '✅ Found' : '❌ Missing');
    console.log('Modal element:', modal ? '✅ Found' : '❌ Missing');
    
    if (dateInput) console.log('Date value:', dateInput.value);
    if (timeInput) console.log('Time value:', timeInput.value);
    
    // Check if form has event listeners
    if (form) {
        console.log('Form has submit listeners:', form._events?.submit || 'Unknown');
    }
}

// Function to simulate form submission
function debugFormSubmission() {
    console.log('=== Debug Form Submission ===');
    
    const form = document.getElementById('testDriveForm');
    const dateInput = document.getElementById('testDriveDate');
    const timeInput = document.getElementById('testDriveTime');
    
    if (!form || !dateInput || !timeInput) {
        console.error('❌ Form elements missing');
        return;
    }
    
    // Set test values
    dateInput.value = '2025-01-20';
    timeInput.value = '10:00';
    
    console.log('Set test values - Date:', dateInput.value, 'Time:', timeInput.value);
    
    // Trigger form submission
    const submitEvent = new Event('submit');
    console.log('Triggering form submission...');
    form.dispatchEvent(submitEvent);
}

// Export functions for console use
window.debugTestDriveFlow = debugTestDriveFlow;
window.debugFormElements = debugFormElements;
window.debugFormSubmission = debugFormSubmission;

console.log('Debug functions loaded. Use:');
console.log('- debugTestDriveFlow() - Test the complete flow');
console.log('- debugFormElements() - Check form elements');
console.log('- debugFormSubmission() - Simulate form submission');