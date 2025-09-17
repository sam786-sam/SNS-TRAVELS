// frontend/js/profile.js (Definitive, Final, Corrected Version)
document.addEventListener('DOMContentLoaded', () => {
    if (!window.SNS) return console.error("FATAL: common.js failed to load.");

    const { $, apiGet, apiPost, toast } = window.SNS;

    const initProfile = async () => {
        // Redirect to login if the user is not authenticated
        if (!localStorage.getItem('token')) {
            window.location.href = '/login.html';
            return;
        }

        const form = $('#profileForm');
        if (!form) return;

        try {
            // Fetch the current user's data from the /api/user/me endpoint
            const userData = await apiGet('/user/me');
            
            // Populate the form fields with the user's data
            $('#name').value = userData.full_name || '';
            $('#email').value = userData.email || '';
            $('#phone').value = userData.phone || '';
            $('#address').value = userData.address || '';

        } catch (error) {
            toast(`Failed to load profile data: ${error.message}`, 'error');
        }

        // Handle the form submission
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = $('#saveBtn');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Saving...';
            
            // Collect the updated data from the form
            const updatedData = {
                full_name: $('#name').value.trim(),
                phone: $('#phone').value.trim(),
                address: $('#address').value.trim()
            };

            try {
                // Send the updated data to the backend
                const response = await apiPost('/user/update', updatedData);
                toast('Profile updated successfully!', 'success');
            } catch (error) {
                toast(`Update failed: ${error.message}`, 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Update Profile';
            }
        });
    };

    initProfile();
});