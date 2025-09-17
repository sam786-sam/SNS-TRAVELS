// Quick backend check script
// Run this with: node check-backend.js

import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000/api';

async function quickBackendCheck() {
    console.log('🔍 QUICK BACKEND CHECK');
    console.log('=====================\n');

    try {
        // Check if server is running
        console.log('1. Checking if server is running...');
        const serverResponse = await fetch('http://localhost:5000');
        console.log('✅ Server is running');

        // Check API endpoints
        console.log('\n2. Checking API endpoints...');
        
        // Test vehicles endpoint (public)
        try {
            const vehiclesResponse = await fetch(`${API_BASE}/vehicles`);
            const vehicles = await vehiclesResponse.json();
            console.log(`✅ /vehicles endpoint working (${vehicles.length} vehicles found)`);
        } catch (error) {
            console.error('❌ /vehicles endpoint failed:', error.message);
        }

        // Test auth endpoint
        try {
            const authResponse = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: 'invalid', password: 'invalid' })
            });
            console.log('✅ /auth/login endpoint responding (returned', authResponse.status, ')');
        } catch (error) {
            console.error('❌ /auth endpoint failed:', error.message);
        }

        // Test bookings endpoint (should fail without auth)
        try {
            const bookingsResponse = await fetch(`${API_BASE}/bookings/me/test-drives`);
            if (bookingsResponse.status === 401) {
                console.log('✅ /bookings endpoint working (correctly requires auth)');
            } else {
                console.log('⚠️ /bookings endpoint returned unexpected status:', bookingsResponse.status);
            }
        } catch (error) {
            console.error('❌ /bookings endpoint failed:', error.message);
        }

    } catch (serverError) {
        console.error('❌ SERVER NOT RUNNING');
        console.log('\n🔧 START THE SERVER:');
        console.log('   cd backend');
        console.log('   npm run dev');
        console.log('\nOr check if it\'s running on a different port.');
        return;
    }

    console.log('\n✅ Backend appears to be working correctly');
    console.log('\n🎯 If backend is OK, the issue is likely in:');
    console.log('   - Frontend form submission');
    console.log('   - User authentication');
    console.log('   - Duplicate booking prevention');
    console.log('   - Frontend display logic');
}

quickBackendCheck().catch(console.error);