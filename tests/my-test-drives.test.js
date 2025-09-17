import { jest } from '@jest/globals';

describe('My Test Drives Page Tests', () => {
  let mockSNS;
  let mockApiGet;

  beforeEach(() => {
    // Setup DOM
    document.body.innerHTML = `
      <div id="testDriveList"></div>
    `;

    // Mock functions
    mockApiGet = jest.fn();

    // Setup mock SNS object
    mockSNS = {
      $: (selector) => document.querySelector(selector),
      apiGet: mockApiGet,
    };

    // Mock window.SNS
    window.SNS = mockSNS;

    // Mock localStorage
    Storage.prototype.getItem = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Test drives display scenarios', () => {
    test('should show login message when no token present', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue(null);

      // Simulate module loading
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      await loadMyTestDrives();

      // Assert
      const listContainer = document.getElementById('testDriveList');
      expect(listContainer.innerHTML).toContain('Please login.');
    });

    test('should display test drives when user has bookings', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue('valid-token');
      const mockTestDrives = [
        {
          booking_id: 1,
          vehicle_title: 'Test Truck',
          test_drive_datetime: '2025-01-20T10:00:00',
          status: 'pending',
          created_at: '2025-01-15T09:00:00',
        },
        {
          booking_id: 2,
          vehicle_title: 'Test Car',
          test_drive_datetime: '2025-01-21T14:00:00',
          status: 'approved',
          created_at: '2025-01-16T10:00:00',
        },
      ];
      mockApiGet.mockResolvedValue(mockTestDrives);

      // Act
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      await loadMyTestDrives();

      // Assert
      expect(mockApiGet).toHaveBeenCalledWith('/bookings/me/test-drives');
      const listContainer = document.getElementById('testDriveList');
      expect(listContainer.innerHTML).toContain('Test Truck');
      expect(listContainer.innerHTML).toContain('Test Car');
      expect(listContainer.innerHTML).toContain('pending');
      expect(listContainer.innerHTML).toContain('approved');
    });

    test('should show no test drives message when list is empty', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue('valid-token');
      mockApiGet.mockResolvedValue([]);

      // Act
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      await loadMyTestDrives();

      // Assert
      const listContainer = document.getElementById('testDriveList');
      expect(listContainer.innerHTML).toContain('You have no test drive requests yet.');
    });

    test('should handle API error gracefully', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue('valid-token');
      mockApiGet.mockRejectedValue(new Error('Network error'));

      // Act
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      await loadMyTestDrives();

      // Assert
      const listContainer = document.getElementById('testDriveList');
      expect(listContainer.innerHTML).toContain('Error loading test drives: Network error');
      expect(listContainer.innerHTML).toContain('color:red');
    });

    test('should format datetime correctly', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue('valid-token');
      const mockTestDrives = [
        {
          booking_id: 1,
          vehicle_title: 'Test Vehicle',
          test_drive_datetime: '2025-01-20T10:30:00',
          status: 'pending',
          created_at: '2025-01-15T09:00:00',
        },
      ];
      mockApiGet.mockResolvedValue(mockTestDrives);

      // Act
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      await loadMyTestDrives();

      // Assert
      const listContainer = document.getElementById('testDriveList');
      // Check that datetime is formatted (exact format may vary by locale)
      expect(listContainer.innerHTML).toContain('1/20/2025'); // Date part
    });

    test('should handle test drive without scheduled datetime', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue('valid-token');
      const mockTestDrives = [
        {
          booking_id: 1,
          vehicle_title: 'Test Vehicle',
          test_drive_datetime: null,
          status: 'pending',
          created_at: '2025-01-15T09:00:00',
        },
      ];
      mockApiGet.mockResolvedValue(mockTestDrives);

      // Act
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      await loadMyTestDrives();

      // Assert
      const listContainer = document.getElementById('testDriveList');
      expect(listContainer.innerHTML).toContain('Not scheduled');
    });

    test('should handle missing vehicle title', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue('valid-token');
      const mockTestDrives = [
        {
          booking_id: 1,
          vehicle_title: null,
          test_drive_datetime: '2025-01-20T10:00:00',
          status: 'pending',
          created_at: '2025-01-15T09:00:00',
        },
      ];
      mockApiGet.mockResolvedValue(mockTestDrives);

      // Act
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      await loadMyTestDrives();

      // Assert
      const listContainer = document.getElementById('testDriveList');
      expect(listContainer.innerHTML).toContain('Unknown Vehicle');
    });

    test('should apply correct badge classes for different statuses', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue('valid-token');
      const mockTestDrives = [
        {
          booking_id: 1,
          vehicle_title: 'Vehicle 1',
          status: 'approved',
          created_at: '2025-01-15T09:00:00',
        },
        {
          booking_id: 2,
          vehicle_title: 'Vehicle 2',
          status: 'rejected',
          created_at: '2025-01-16T09:00:00',
        },
        {
          booking_id: 3,
          vehicle_title: 'Vehicle 3',
          status: 'pending',
          created_at: '2025-01-17T09:00:00',
        },
      ];
      mockApiGet.mockResolvedValue(mockTestDrives);

      // Act
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      await loadMyTestDrives();

      // Assert
      const listContainer = document.getElementById('testDriveList');
      expect(listContainer.innerHTML).toContain('badge success');
      expect(listContainer.innerHTML).toContain('badge danger');
      expect(listContainer.innerHTML).toContain('badge">pending'); // No special class for pending
    });
  });

  describe('Authentication edge cases', () => {
    test('should handle expired token gracefully', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue('expired-token');
      mockApiGet.mockRejectedValue(new Error('Token expired'));

      // Act
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      await loadMyTestDrives();

      // Assert
      const listContainer = document.getElementById('testDriveList');
      expect(listContainer.innerHTML).toContain('Error loading test drives: Token expired');
    });

    test('should handle unauthorized access', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue('invalid-token');
      mockApiGet.mockRejectedValue(new Error('Unauthorized'));

      // Act
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      await loadMyTestDrives();

      // Assert
      const listContainer = document.getElementById('testDriveList');
      expect(listContainer.innerHTML).toContain('Error loading test drives: Unauthorized');
    });
  });

  describe('Data integrity scenarios', () => {
    test('should handle malformed API response', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue('valid-token');
      mockApiGet.mockResolvedValue(null); // Unexpected null response

      // Act & Assert
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      
      // This should throw an error since we're trying to call .length on null
      await expect(loadMyTestDrives()).rejects.toThrow();
    });

    test('should handle very large dataset', async () => {
      // Arrange
      localStorage.getItem.mockReturnValue('valid-token');
      
      // Create 100 test drives
      const mockTestDrives = Array.from({ length: 100 }, (_, i) => ({
        booking_id: i + 1,
        vehicle_title: `Vehicle ${i + 1}`,
        test_drive_datetime: '2025-01-20T10:00:00',
        status: 'pending',
        created_at: '2025-01-15T09:00:00',
      }));
      
      mockApiGet.mockResolvedValue(mockTestDrives);

      // Act
      const { loadMyTestDrives } = await import('./my-test-drives-helper.js');
      await loadMyTestDrives();

      // Assert
      const listContainer = document.getElementById('testDriveList');
      expect(listContainer.innerHTML).toContain('Vehicle 1');
      expect(listContainer.innerHTML).toContain('Vehicle 100');
      expect(mockApiGet).toHaveBeenCalledWith('/bookings/me/test-drives');
    });
  });
});