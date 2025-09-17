// EMERGENCY DEBUG - Copy this into browser console on vehicle detail page
// This will identify the exact issue

console.clear();
console.log('🚨 EMERGENCY TEST DRIVE DEBUG');
console.log('=============================\n');

// Step 1: Basic checks
if (!window.SNS) {
    console.error('❌ CRITICAL: window.SNS not loaded');
    console.log('🔧 FIX: Refresh the page and ensure common.js loads');
    return;
}

const token = localStorage.getItem('token');
if (!token) {
    console.error('❌ CRITICAL: No authentication token');
    console.log('🔧 FIX: Please log in first');
    return;
}

const vehicleId = window.SNS.qp('id');
if (!vehicleId) {
    console.error('❌ CRITICAL: No vehicle ID in URL');
    console.log('🔧 FIX: Ensure URL has ?id=X parameter');
    return;
}

console.log('✅ Basic checks passed');
console.log('Vehicle ID:', vehicleId);
console.log('User token present');

// Step 2: Test form elements
const form = document.getElementById('testDriveForm');
const dateInput = document.getElementById('testDriveDate');
const timeInput = document.getElementById('testDriveTime');

if (!form || !dateInput || !timeInput) {
    console.error('❌ CRITICAL: Form elements missing');
    console.log('Form:', form ? 'Found' : 'Missing');
    console.log('Date input:', dateInput ? 'Found' : 'Missing'); 
    console.log('Time input:', timeInput ? 'Found' : 'Missing');
    console.log('🔧 FIX: Page may not have loaded correctly');
    return;
}

console.log('✅ Form elements found');

// Step 3: Test API directly
async function testAPI() {
    console.log('\n🧪 Testing API calls...');
    
    try {
        // Test 1: Check existing bookings
        console.log('Testing GET /api/bookings/me/test-drives...');
        const existing = await window.SNS.apiGet('/bookings/me/test-drives');
        console.log(`✅ GET successful: ${existing.length} existing test drives`);
        
        // Check if user already has booking for this vehicle
        const duplicate = existing.find(b => b.vehicle_id == vehicleId);
        if (duplicate) {
            console.warn('⚠️ FOUND THE PROBLEM: User already has test drive for this vehicle!');
            console.log('Existing booking:', duplicate);
            console.log('🔧 FIX: This is why no new booking is created');
            return 'DUPLICATE_BOOKING';
        }
        
        // Test 2: Try creating a booking
        console.log('Testing POST /api/bookings...');
        const bookingData = {
            vehicle_id: parseInt(vehicleId),
            booking_type: 'test_drive',
            datetime: '2025-01-25T14:00:00'
        };
        
        console.log('Sending:', bookingData);
        
        const result = await window.SNS.apiPost('/bookings', bookingData);
        console.log('✅ POST successful:', result);
        
        // Test 3: Verify booking was created
        console.log('Verifying booking was created...');
        const updated = await window.SNS.apiGet('/bookings/me/test-drives');
        const newCount = updated.length - existing.length;
        
        if (newCount > 0) {
            console.log(`✅ SUCCESS: ${newCount} new booking created!`);
            console.log('New booking:', updated[0]);
            return 'SUCCESS';
        } else {
            console.error('❌ PROBLEM: Booking API returned success but no new booking found');
            console.log('🔧 This indicates a backend issue');
            return 'BACKEND_ISSUE';
        }
        
    } catch (error) {
        console.error('❌ API ERROR:', error.message);
        
        if (error.message.includes('already requested')) {
            console.warn('⚠️ FOUND THE PROBLEM: Duplicate booking prevention');
            console.log('🔧 FIX: User already has a test drive request for this vehicle');
            return 'DUPLICATE_ERROR';
        } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
            console.error('❌ AUTHENTICATION ERROR');
            console.log('🔧 FIX: Please log out and log back in');
            return 'AUTH_ERROR';
        } else {
            console.error('❌ UNKNOWN API ERROR:', error);
            return 'API_ERROR';
        }
    }
}

// Step 4: Test form submission
function testFormSubmission() {
    console.log('\n🧪 Testing form submission...');
    
    // Set test values
    dateInput.value = '2025-01-25';
    timeInput.value = '14:00';
    
    console.log('Set form values:', dateInput.value, timeInput.value);
    
    // Monitor network requests
    let networkCalls = [];
    const originalFetch = window.fetch;
    window.fetch = function(...args) {
        networkCalls.push(args);
        return originalFetch.apply(this, args);
    };
    
    // Monitor SNS API calls
    let apiCalls = [];
    const originalApiPost = window.SNS.apiPost;
    window.SNS.apiPost = function(...args) {
        apiCalls.push(args);
        return originalApiPost.apply(this, args);
    };
    
    // Trigger form submit
    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
    form.dispatchEvent(submitEvent);
    
    // Check what happened
    setTimeout(() => {
        console.log('Network calls captured:', networkCalls.length);
        console.log('API calls captured:', apiCalls.length);
        
        if (apiCalls.length === 0) {
            console.error('❌ PROBLEM: Form submission did not trigger API call');
            console.log('🔧 FIX: Form event handler is not working');
            console.log('Check vehicle-detail.js for errors');
        } else {
            console.log('✅ Form submission triggered API call:', apiCalls[0]);
        }
        
        // Restore original functions
        window.fetch = originalFetch;
        window.SNS.apiPost = originalApiPost;
        
    }, 1000);
}

// Run the tests
testAPI().then(result => {
    console.log('\n📊 DIAGNOSIS RESULT:', result);
    
    switch(result) {
        case 'DUPLICATE_BOOKING':
        case 'DUPLICATE_ERROR':
            console.log('\n🎯 SOLUTION: User already has a test drive request');
            console.log('This is actually working correctly!');
            console.log('The booking exists but may not be showing on My Test Drives page');
            console.log('Check the My Test Drives page display logic');
            break;
            
        case 'SUCCESS':
            console.log('\n🎯 SOLUTION: API is working correctly');
            console.log('The issue may be in the form submission or page display');
            console.log('Testing form submission...');
            testFormSubmission();
            break;
            
        case 'AUTH_ERROR':
            console.log('\n🎯 SOLUTION: Log out and log back in');
            console.log('Run: window.SNS.logout()');
            break;
            
        case 'BACKEND_ISSUE':
            console.log('\n🎯 SOLUTION: Backend database issue');
            console.log('Check server logs and database');
            break;
            
        default:
            console.log('\n🎯 SOLUTION: Unknown issue - check server status');
    }
    
    console.log('\n📋 NEXT STEPS:');
    console.log('1. Check the My Test Drives page: /my-test-drives.html');
    console.log('2. Look in Network tab when submitting form');
    console.log('3. Check backend server logs');
    console.log('4. Verify database has the booking');
});