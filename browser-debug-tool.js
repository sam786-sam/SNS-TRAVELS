// =================================================================
// TEST DRIVE DEBUGGING TOOL
// =================================================================
// Paste this entire script into the browser console on the vehicle detail page
// Run: await testDriveDebugger()

window.testDriveDebugger = async function() {
    console.clear();
    console.log('🔍 TEST DRIVE DEBUGGING TOOL');
    console.log('===============================\n');

    const results = {
        prerequisites: {},
        apiTests: {},
        formTests: {},
        recommendations: []
    };

    // Step 1: Check Prerequisites
    console.log('1️⃣ CHECKING PREREQUISITES');
    console.log('─────────────────────────');

    // Check if SNS is loaded
    if (window.SNS) {
        results.prerequisites.sns = '✅ Available';
        console.log('✅ window.SNS is available');
    } else {
        results.prerequisites.sns = '❌ Missing';
        console.error('❌ window.SNS is not available');
        results.recommendations.push('Reload the page to ensure common.js loads properly');
        return results;
    }

    // Check authentication
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    if (token && user) {
        results.prerequisites.auth = `✅ Authenticated as ${user.full_name}`;
        console.log(`✅ User authenticated: ${user.full_name} (ID: ${user.user_id})`);
    } else {
        results.prerequisites.auth = '❌ Not authenticated';
        console.error('❌ User is not authenticated');
        results.recommendations.push('Please log in first');
        return results;
    }

    // Check vehicle ID
    const vehicleId = window.SNS.qp('id');
    if (vehicleId) {
        results.prerequisites.vehicleId = `✅ Vehicle ID: ${vehicleId}`;
        console.log(`✅ Vehicle ID from URL: ${vehicleId}`);
    } else {
        results.prerequisites.vehicleId = '❌ Missing vehicle ID';
        console.error('❌ No vehicle ID in URL');
        results.recommendations.push('Ensure you are on a vehicle detail page with ?id=X in URL');
        return results;
    }

    // Step 2: Test API Endpoints
    console.log('\n2️⃣ TESTING API ENDPOINTS');
    console.log('─────────────────────────');

    try {
        // Test vehicle details API
        console.log('Testing vehicle details API...');
        const vehicle = await window.SNS.apiGet(`/vehicles/${vehicleId}`);
        results.apiTests.vehicleDetails = '✅ Working';
        console.log('✅ Vehicle details loaded:', vehicle.title);

        // Test existing test drives API
        console.log('Testing get test drives API...');
        const existingTestDrives = await window.SNS.apiGet('/bookings/me/test-drives');
        results.apiTests.getTestDrives = `✅ Working (${existingTestDrives.length} found)`;
        console.log(`✅ Get test drives API working. Found ${existingTestDrives.length} existing bookings:`);
        
        if (existingTestDrives.length > 0) {
            existingTestDrives.forEach((booking, index) => {
                console.log(`   ${index + 1}. ${booking.vehicle_title || 'Unknown'} - ${booking.status} - ${booking.created_at}`);
            });
        }

        // Check if user already has booking for this vehicle
        const existingForThisVehicle = existingTestDrives.find(b => b.vehicle_id == vehicleId);
        if (existingForThisVehicle) {
            console.warn(`⚠️ User already has a test drive booking for vehicle ${vehicleId}:`, existingForThisVehicle);
            results.apiTests.duplicateCheck = `⚠️ Duplicate exists (ID: ${existingForThisVehicle.booking_id})`;
        } else {
            results.apiTests.duplicateCheck = '✅ No duplicates';
        }

    } catch (apiError) {
        results.apiTests.error = `❌ ${apiError.message}`;
        console.error('❌ API Error:', apiError);
        results.recommendations.push(`Fix API error: ${apiError.message}`);
        return results;
    }

    // Step 3: Test Form Elements
    console.log('\n3️⃣ CHECKING FORM ELEMENTS');
    console.log('─────────────────────────');

    const form = document.getElementById('testDriveForm');
    const dateInput = document.getElementById('testDriveDate');
    const timeInput = document.getElementById('testDriveTime');
    const modal = document.getElementById('testDriveModal');
    const submitBtn = form?.querySelector('button[type="submit"]');

    results.formTests.form = form ? '✅ Found' : '❌ Missing';
    results.formTests.dateInput = dateInput ? '✅ Found' : '❌ Missing';
    results.formTests.timeInput = timeInput ? '✅ Found' : '❌ Missing';
    results.formTests.modal = modal ? '✅ Found' : '❌ Missing';
    results.formTests.submitBtn = submitBtn ? '✅ Found' : '❌ Missing';

    console.log('Form element:', results.formTests.form);
    console.log('Date input:', results.formTests.dateInput);
    console.log('Time input:', results.formTests.timeInput);
    console.log('Modal:', results.formTests.modal);
    console.log('Submit button:', results.formTests.submitBtn);

    if (!form || !dateInput || !timeInput) {
        results.recommendations.push('Form elements are missing - check if vehicle-detail.js loaded correctly');
        return results;
    }

    // Step 4: Test Form Submission
    console.log('\n4️⃣ TESTING FORM SUBMISSION');
    console.log('─────────────────────────');

    // Set test values
    const testDate = '2025-01-25';
    const testTime = '14:30';
    
    dateInput.value = testDate;
    timeInput.value = testTime;
    
    console.log(`Setting test values: ${testDate} at ${testTime}`);
    
    // Override the form submission temporarily to capture the data
    let capturedSubmissionData = null;
    let capturedApiCall = null;
    
    // Backup original apiPost
    const originalApiPost = window.SNS.apiPost;
    
    // Mock apiPost to capture the call
    window.SNS.apiPost = async (endpoint, data) => {
        capturedApiCall = { endpoint, data };
        console.log('📤 Captured API call:', endpoint, data);
        
        // Call the original API
        return await originalApiPost(endpoint, data);
    };
    
    try {
        console.log('Triggering form submission...');
        
        // Create and dispatch submit event
        const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
        form.dispatchEvent(submitEvent);
        
        // Wait a moment for async operations
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        if (capturedApiCall) {
            results.formTests.submission = '✅ Form submitted successfully';
            results.formTests.submissionData = capturedApiCall;
            console.log('✅ Form submission captured:', capturedApiCall);
            
            // Verify the data structure
            const { endpoint, data } = capturedApiCall;
            if (endpoint === '/bookings' && 
                data.vehicle_id == vehicleId && 
                data.booking_type === 'test_drive' && 
                data.datetime) {
                results.formTests.dataValidation = '✅ Data structure correct';
                console.log('✅ Submission data structure is correct');
            } else {
                results.formTests.dataValidation = '❌ Data structure incorrect';
                console.error('❌ Submission data structure is incorrect:', data);
                results.recommendations.push('Check form data structure in vehicle-detail.js');
            }
        } else {
            results.formTests.submission = '❌ Form submission not captured';
            console.error('❌ Form submission was not captured');
            results.recommendations.push('Form submission handler may not be working');
        }
        
    } catch (submissionError) {
        results.formTests.submission = `❌ Error: ${submissionError.message}`;
        console.error('❌ Form submission error:', submissionError);
        results.recommendations.push(`Fix form submission error: ${submissionError.message}`);
    }
    
    // Restore original apiPost
    window.SNS.apiPost = originalApiPost;

    // Step 5: Verify Final State
    console.log('\n5️⃣ CHECKING FINAL STATE');
    console.log('─────────────────────────');

    try {
        // Check test drives again
        const finalTestDrives = await window.SNS.apiGet('/bookings/me/test-drives');
        const newBookings = finalTestDrives.length - (existingTestDrives?.length || 0);
        
        if (newBookings > 0) {
            results.apiTests.finalVerification = `✅ ${newBookings} new booking(s) created`;
            console.log(`✅ ${newBookings} new test drive booking(s) created!`);
            
            const latestBooking = finalTestDrives[0]; // Assuming ordered by created_at DESC
            console.log('📋 Latest booking:', latestBooking);
        } else {
            results.apiTests.finalVerification = '⚠️ No new bookings detected';
            console.warn('⚠️ No new bookings were created');
            results.recommendations.push('Booking creation may have failed silently');
        }
        
    } catch (verificationError) {
        results.apiTests.finalVerification = `❌ Error: ${verificationError.message}`;
        console.error('❌ Final verification error:', verificationError);
    }

    // Step 6: Display Summary
    console.log('\n📋 DEBUGGING SUMMARY');
    console.log('════════════════════');
    console.table(results);

    if (results.recommendations.length > 0) {
        console.log('\n💡 RECOMMENDATIONS:');
        results.recommendations.forEach((rec, i) => {
            console.log(`   ${i + 1}. ${rec}`);
        });
    }

    console.log('\n🔍 Debug complete! Check the results above.');
    return results;
};

// Helper function to check My Test Drives page
window.checkMyTestDrivesPage = async function() {
    console.log('🔍 CHECKING MY TEST DRIVES PAGE');
    console.log('════════════════════════════════');
    
    if (!window.SNS) {
        console.error('❌ window.SNS not available');
        return;
    }
    
    try {
        const testDrives = await window.SNS.apiGet('/bookings/me/test-drives');
        console.log(`✅ API returned ${testDrives.length} test drives:`);
        
        if (testDrives.length === 0) {
            console.log('   📝 No test drives found');
        } else {
            testDrives.forEach((drive, index) => {
                console.log(`   ${index + 1}. ${drive.vehicle_title || 'Unknown Vehicle'}`);
                console.log(`      Status: ${drive.status}`);
                console.log(`      Datetime: ${drive.test_drive_datetime || 'Not set'}`);
                console.log(`      Created: ${drive.created_at}`);
                console.log(`      Booking ID: ${drive.booking_id}`);
                console.log('');
            });
        }
    } catch (error) {
        console.error('❌ Error loading test drives:', error);
    }
};

console.log('🔍 Test Drive Debugging Tool Loaded!');
console.log('');
console.log('Usage on Vehicle Detail page:');
console.log('  await testDriveDebugger()');
console.log('');
console.log('Usage on My Test Drives page:');
console.log('  await checkMyTestDrivesPage()');
console.log('');