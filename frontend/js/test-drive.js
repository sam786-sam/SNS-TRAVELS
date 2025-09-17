const { $, apiPost } = window.SNS;
$('#bookTestBtn')?.addEventListener('click', async ()=>{
  const vehicle_id = document.querySelector('#vehicleId').value;
  const datetime = document.querySelector('#datetime').value;
  try{
    await apiPost('/bookings', { vehicle_id, booking_type:'test_drive', amount: 0, datetime });
    alert('Test drive booked!');
  }catch(e){ alert('Failed: '+e.message); }
});
