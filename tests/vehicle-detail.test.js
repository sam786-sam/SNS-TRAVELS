import { jest } from '@jest/globals';

// Mock the vehicle-detail module
describe('Vehicle Detail Tests', () => {
  let mockSNS;
  let mockVehicle;
  let mockApiGet;
  let mockApiPost;
  let mockToast;
  let mockQP;

  beforeEach(() => {
    // Setup DOM
    document.body.innerHTML = `
      <div id="vehicleDetailContainer"></div>
      <div id="testDriveModal" style="display: none;">
        <div id="modalVehicleName"></div>
        <button id="closeModal">Close</button>
      </div>
      <form id="testDriveForm">
        <input type="date" id="testDriveDate" />
        <input type="time" id="testDriveTime" />
        <button type="submit">Request Test Drive</button>
      </form>
    `;

    // Mock functions
    mockApiGet = jest.fn();
    mockApiPost = jest.fn();
    mockToast = jest.fn();
    mockQP = jest.fn();

    // Setup mock SNS object
    mockSNS = {
      $: (selector) => document.querySelector(selector),
      apiGet: mockApiGet,
      apiPost: mockApiPost,
      fmtMoney: (amount) => `₹${amount}`,
      qp: mockQP,
      toast: mockToast,
    };

    // Mock window.SNS
    window.SNS = mockSNS;

    // Mock currentVehicle data
    mockVehicle = {
      vehicle_id: 1,
      title: 'Test Vehicle',
      price: 500000,
      status: 'available',
      category: 'truck',
      condition: 'new',
      brand: 'Mahendra',
      model: '2022',
      year: 2023,
      fuel_type: 'Petrol',
      transmission: 'Manual',
      cover_image: '/images/test.jpg'
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Successful test drive request', () => {
    test('should successfully submit test drive request with valid data', async () => {
      // Arrange
      mockQP.mockReturnValue('1'); // vehicle ID
      mockApiGet.mockResolvedValue(mockVehicle);
      mockApiPost.mockResolvedValue({ message: 'Request submitted successfully!' });

      // Simulate module loading
      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      const form = document.getElementById('testDriveForm');
      const dateInput = document.getElementById('testDriveDate');
      const timeInput = document.getElementById('testDriveTime');

      // Set valid date and time
      dateInput.value = '2025-01-20';
      timeInput.value = '10:00';

      // Act
      const event = new Event('submit');
      form.dispatchEvent(event);

      // Wait for async operations
      await new Promise(resolve => setTimeout(resolve, 0));

      // Assert
      expect(mockApiPost).toHaveBeenCalledWith('/bookings', {
        vehicle_id: 1,
        booking_type: 'test_drive',
        datetime: '2025-01-20T10:00:00'
      });
      expect(mockToast).toHaveBeenCalledWith('Request submitted successfully!', 'success');
    });
  });

  describe('Invalid vehicle ID handling', () => {
    test('should show error when no vehicle ID provided', async () => {
      // Arrange
      mockQP.mockReturnValue(null); // No vehicle ID

      // Act
      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      // Assert
      const container = document.getElementById('vehicleDetailContainer');
      expect(container.innerHTML).toContain('Error: No vehicle ID provided.');
    });

    test('should show error when vehicle not found', async () => {
      // Arrange
      mockQP.mockReturnValue('999'); // Non-existent vehicle ID
      mockApiGet.mockResolvedValue(null);

      // Act
      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      // Assert
      const container = document.getElementById('vehicleDetailContainer');
      expect(container.innerHTML).toContain('Error: Vehicle not found.');
    });
  });

  describe('Missing date or time validation', () => {
    test('should show error when date is missing', async () => {
      // Arrange
      mockQP.mockReturnValue('1');
      mockApiGet.mockResolvedValue(mockVehicle);

      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      const form = document.getElementById('testDriveForm');
      const timeInput = document.getElementById('testDriveTime');

      // Set only time, no date
      timeInput.value = '10:00';

      // Act
      const event = new Event('submit');
      form.dispatchEvent(event);

      // Assert
      expect(mockToast).toHaveBeenCalledWith('Please select a date and time.', 'error');
      expect(mockApiPost).not.toHaveBeenCalled();
    });

    test('should show error when time is missing', async () => {
      // Arrange
      mockQP.mockReturnValue('1');
      mockApiGet.mockResolvedValue(mockVehicle);

      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      const form = document.getElementById('testDriveForm');
      const dateInput = document.getElementById('testDriveDate');

      // Set only date, no time
      dateInput.value = '2025-01-20';

      // Act
      const event = new Event('submit');
      form.dispatchEvent(event);

      // Assert
      expect(mockToast).toHaveBeenCalledWith('Please select a date and time.', 'error');
      expect(mockApiPost).not.toHaveBeenCalled();
    });
  });

  describe('User already has test drive', () => {
    test('should handle duplicate test drive request error', async () => {
      // Arrange
      mockQP.mockReturnValue('1');
      mockApiGet.mockResolvedValue(mockVehicle);
      mockApiPost.mockRejectedValue(new Error('You have already requested a test drive for this vehicle.'));

      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      const form = document.getElementById('testDriveForm');
      const dateInput = document.getElementById('testDriveDate');
      const timeInput = document.getElementById('testDriveTime');

      dateInput.value = '2025-01-20';
      timeInput.value = '10:00';

      // Act
      const event = new Event('submit');
      form.dispatchEvent(event);

      // Wait for async operations
      await new Promise(resolve => setTimeout(resolve, 0));

      // Assert
      expect(mockToast).toHaveBeenCalledWith('You have already requested a test drive for this vehicle.', 'error');
    });
  });

  describe('Unauthenticated user request', () => {
    test('should handle authentication error', async () => {
      // Arrange
      mockQP.mockReturnValue('1');
      mockApiGet.mockResolvedValue(mockVehicle);
      mockApiPost.mockRejectedValue(new Error('Unauthorized'));

      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      const form = document.getElementById('testDriveForm');
      const dateInput = document.getElementById('testDriveDate');
      const timeInput = document.getElementById('testDriveTime');

      dateInput.value = '2025-01-20';
      timeInput.value = '10:00';

      // Act
      const event = new Event('submit');
      form.dispatchEvent(event);

      // Wait for async operations
      await new Promise(resolve => setTimeout(resolve, 0));

      // Assert
      expect(mockToast).toHaveBeenCalledWith('Unauthorized', 'error');
    });
  });

  describe('API network error handling', () => {
    test('should handle network error gracefully', async () => {
      // Arrange
      mockQP.mockReturnValue('1');
      mockApiGet.mockResolvedValue(mockVehicle);
      mockApiPost.mockRejectedValue(new Error('Network error'));

      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      const form = document.getElementById('testDriveForm');
      const dateInput = document.getElementById('testDriveDate');
      const timeInput = document.getElementById('testDriveTime');

      dateInput.value = '2025-01-20';
      timeInput.value = '10:00';

      // Act
      const event = new Event('submit');
      form.dispatchEvent(event);

      // Wait for async operations
      await new Promise(resolve => setTimeout(resolve, 0));

      // Assert
      expect(mockToast).toHaveBeenCalledWith('Network error', 'error');
    });

    test('should handle vehicle loading error', async () => {
      // Arrange
      mockQP.mockReturnValue('1');
      mockApiGet.mockRejectedValue(new Error('Failed to load vehicle'));

      // Act
      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      // Assert
      const container = document.getElementById('vehicleDetailContainer');
      expect(container.innerHTML).toContain('Error loading vehicle: Failed to load vehicle');
    });
  });

  describe('Modal display and hide functionality', () => {
    test('should show modal when test drive button is clicked', async () => {
      // Arrange
      mockQP.mockReturnValue('1');
      mockApiGet.mockResolvedValue(mockVehicle);

      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      // Add test drive button to DOM
      document.body.innerHTML += '<button id="testDriveBtn">Test Drive</button>';
      const testDriveBtn = document.getElementById('testDriveBtn');
      const modal = document.getElementById('testDriveModal');
      const modalVehicleName = document.getElementById('modalVehicleName');

      // Act
      testDriveBtn.click();

      // Assert
      expect(modal.style.display).toBe('flex');
      expect(modalVehicleName.textContent).toBe(mockVehicle.title);
    });

    test('should hide modal when close button is clicked', async () => {
      // Arrange
      mockQP.mockReturnValue('1');
      mockApiGet.mockResolvedValue(mockVehicle);

      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      const modal = document.getElementById('testDriveModal');
      const closeModal = document.getElementById('closeModal');

      // Show modal first
      modal.style.display = 'flex';

      // Act
      closeModal.click();

      // Assert
      expect(modal.style.display).toBe('none');
    });
  });

  describe('Form reset after submission', () => {
    test('should reset form after successful submission', async () => {
      // Arrange
      mockQP.mockReturnValue('1');
      mockApiGet.mockResolvedValue(mockVehicle);
      mockApiPost.mockResolvedValue({ message: 'Request submitted successfully!' });

      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      const form = document.getElementById('testDriveForm');
      const dateInput = document.getElementById('testDriveDate');
      const timeInput = document.getElementById('testDriveTime');
      const modal = document.getElementById('testDriveModal');

      // Set form values
      dateInput.value = '2025-01-20';
      timeInput.value = '10:00';
      modal.style.display = 'flex';

      // Act
      const event = new Event('submit');
      form.dispatchEvent(event);

      // Wait for async operations
      await new Promise(resolve => setTimeout(resolve, 0));

      // Assert
      expect(dateInput.value).toBe('');
      expect(timeInput.value).toBe('');
      expect(modal.style.display).toBe('none');
    });

    test('should reset button state after error', async () => {
      // Arrange
      mockQP.mockReturnValue('1');
      mockApiGet.mockResolvedValue(mockVehicle);
      mockApiPost.mockRejectedValue(new Error('API Error'));

      const { loadVehicleDetail } = await import('./vehicle-detail-helper.js');
      await loadVehicleDetail();

      const form = document.getElementById('testDriveForm');
      const submitBtn = form.querySelector('button[type="submit"]');
      const dateInput = document.getElementById('testDriveDate');
      const timeInput = document.getElementById('testDriveTime');

      dateInput.value = '2025-01-20';
      timeInput.value = '10:00';

      // Act
      const event = new Event('submit');
      form.dispatchEvent(event);

      // Wait for async operations
      await new Promise(resolve => setTimeout(resolve, 0));

      // Assert
      expect(submitBtn.disabled).toBe(false);
      expect(submitBtn.textContent).toBe('Request Test Drive');
    });
  });
});