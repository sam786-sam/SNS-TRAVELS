import { jest } from '@jest/globals';

// Mock the database and models
const mockPool = {
  query: jest.fn(),
  getConnection: jest.fn(),
};

const mockCreateBooking = jest.fn();
const mockGetUserBookingsByType = jest.fn();

jest.unstable_mockModule('../backend/config/database.js', () => ({
  pool: mockPool,
}));

jest.unstable_mockModule('../backend/models/Booking.js', () => ({
  createBooking: mockCreateBooking,
  getUserBookingsByType: mockGetUserBookingsByType,
}));

describe('Booking Controller Tests', () => {
  let bookingController;
  let mockReq;
  let mockRes;

  beforeAll(async () => {
    bookingController = await import('../backend/controllers/bookingController.js');
  });

  beforeEach(() => {
    mockReq = {
      user: { id: 1 },
      body: {},
    };
    
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    jest.clearAllMocks();
  });

  describe('createBookingCtrl - Successful test drive request', () => {
    test('should create test drive booking successfully', async () => {
      // Arrange
      mockReq.body = {
        vehicle_id: 1,
        booking_type: 'test_drive',
        datetime: '2025-01-20T10:00:00',
      };
      
      mockPool.query.mockResolvedValue([[]]);  // No existing booking
      mockCreateBooking.mockResolvedValue(123); // New booking ID

      // Act
      await bookingController.createBookingCtrl(mockReq, mockRes);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT booking_id FROM bookings WHERE user_id = ? AND vehicle_id = ? AND booking_type = ?',
        [1, 1, 'test_drive']
      );
      expect(mockCreateBooking).toHaveBeenCalledWith({
        user_id: 1,
        vehicle_id: 1,
        booking_type: 'test_drive',
        amount: 0,
        datetime: '2025-01-20T10:00:00',
      });
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        booking_id: 123,
        message: 'Request submitted successfully!',
      });
    });
  });

  describe('createBookingCtrl - Input validation', () => {
    test('should return error for missing vehicle_id', async () => {
      // Arrange
      mockReq.body = {
        booking_type: 'test_drive',
        datetime: '2025-01-20T10:00:00',
      };

      // Act
      await bookingController.createBookingCtrl(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'vehicle_id & booking_type are required',
      });
      expect(mockCreateBooking).not.toHaveBeenCalled();
    });

    test('should return error for missing booking_type', async () => {
      // Arrange
      mockReq.body = {
        vehicle_id: 1,
        datetime: '2025-01-20T10:00:00',
      };

      // Act
      await bookingController.createBookingCtrl(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'vehicle_id & booking_type are required',
      });
      expect(mockCreateBooking).not.toHaveBeenCalled();
    });
  });

  describe('createBookingCtrl - Duplicate booking handling', () => {
    test('should prevent duplicate test drive booking', async () => {
      // Arrange
      mockReq.body = {
        vehicle_id: 1,
        booking_type: 'test_drive',
        datetime: '2025-01-20T10:00:00',
      };
      
      // Existing booking found
      mockPool.query.mockResolvedValue([[{ booking_id: 456 }]]);

      // Act
      await bookingController.createBookingCtrl(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(409);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'You have already requested a test drive for this vehicle.',
      });
      expect(mockCreateBooking).not.toHaveBeenCalled();
    });
  });

  describe('createBookingCtrl - Database error handling', () => {
    test('should handle database connection error', async () => {
      // Arrange
      mockReq.body = {
        vehicle_id: 1,
        booking_type: 'test_drive',
        datetime: '2025-01-20T10:00:00',
      };
      
      mockPool.query.mockRejectedValue(new Error('Database connection failed'));

      // Act
      await bookingController.createBookingCtrl(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'An unexpected error occurred on the server.',
      });
    });

    test('should handle duplicate entry database error', async () => {
      // Arrange
      mockReq.body = {
        vehicle_id: 1,
        booking_type: 'test_drive',
        datetime: '2025-01-20T10:00:00',
      };
      
      const duplicateError = new Error('Duplicate entry');
      duplicateError.code = 'ER_DUP_ENTRY';
      mockPool.query.mockRejectedValue(duplicateError);

      // Act
      await bookingController.createBookingCtrl(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(409);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'You have already requested a test drive for this vehicle.',
      });
    });
  });

  describe('getMyTestDrives - Retrieve user test drives', () => {
    test('should return user test drives successfully', async () => {
      // Arrange
      const mockTestDrives = [
        {
          booking_id: 1,
          vehicle_title: 'Test Vehicle',
          test_drive_datetime: '2025-01-20T10:00:00',
          status: 'pending',
          created_at: '2025-01-15T09:00:00',
        },
      ];
      
      mockGetUserBookingsByType.mockResolvedValue(mockTestDrives);

      // Act
      await bookingController.getMyTestDrives(mockReq, mockRes);

      // Assert
      expect(mockGetUserBookingsByType).toHaveBeenCalledWith(1, 'test_drive');
      expect(mockRes.json).toHaveBeenCalledWith(mockTestDrives);
    });

    test('should handle error when retrieving test drives', async () => {
      // Arrange
      mockGetUserBookingsByType.mockRejectedValue(new Error('Database error'));

      // Act
      await bookingController.getMyTestDrives(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'Database error',
      });
    });

    test('should return empty array when user has no test drives', async () => {
      // Arrange
      mockGetUserBookingsByType.mockResolvedValue([]);

      // Act
      await bookingController.getMyTestDrives(mockReq, mockRes);

      // Assert
      expect(mockRes.json).toHaveBeenCalledWith([]);
    });
  });

  describe('Integration test scenarios', () => {
    test('should handle complete test drive booking flow', async () => {
      // Arrange - Simulate a complete flow
      const testDriveData = {
        vehicle_id: 1,
        booking_type: 'test_drive',
        datetime: '2025-01-20T10:00:00',
      };
      
      mockReq.body = testDriveData;
      
      // First check - no existing booking
      mockPool.query.mockResolvedValueOnce([[]]);
      
      // Create new booking
      mockCreateBooking.mockResolvedValue(123);
      
      // Act - Create booking
      await bookingController.createBookingCtrl(mockReq, mockRes);
      
      // Verify booking was created
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        booking_id: 123,
        message: 'Request submitted successfully!',
      });
      
      // Now test retrieval
      const mockBookings = [{
        booking_id: 123,
        vehicle_title: 'Test Vehicle',
        test_drive_datetime: '2025-01-20T10:00:00',
        status: 'pending',
        created_at: new Date().toISOString(),
      }];
      
      mockGetUserBookingsByType.mockResolvedValue(mockBookings);
      
      // Reset response mock for second call
      mockRes.json.mockClear();
      
      // Act - Get test drives
      await bookingController.getMyTestDrives(mockReq, mockRes);
      
      // Assert - Should return the created booking
      expect(mockRes.json).toHaveBeenCalledWith(mockBookings);
    });
  });
});