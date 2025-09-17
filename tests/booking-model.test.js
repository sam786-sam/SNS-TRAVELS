import { jest } from '@jest/globals';

// Mock the database connection
const mockPool = {
  query: jest.fn(),
};

jest.unstable_mockModule('../backend/config/database.js', () => ({
  pool: mockPool,
}));

describe('Booking Model Tests', () => {
  let bookingModel;

  beforeAll(async () => {
    bookingModel = await import('../backend/models/Booking.js');
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createBooking function', () => {
    test('should create booking with all parameters', async () => {
      // Arrange
      const bookingData = {
        user_id: 1,
        vehicle_id: 2,
        booking_type: 'test_drive',
        amount: 100,
        datetime: '2025-01-20T10:00:00',
      };
      
      const mockResult = { insertId: 123 };
      mockPool.query.mockResolvedValue([mockResult]);

      // Act
      const result = await bookingModel.createBooking(bookingData);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO bookings (user_id, vehicle_id, booking_type, status, amount, test_drive_datetime) VALUES (?,?,?,?,?,?)',
        [1, 2, 'test_drive', 'pending', 100, '2025-01-20T10:00:00']
      );
      expect(result).toBe(123);
    });

    test('should create booking with default amount when amount is null', async () => {
      // Arrange
      const bookingData = {
        user_id: 1,
        vehicle_id: 2,
        booking_type: 'test_drive',
        amount: null,
        datetime: '2025-01-20T10:00:00',
      };
      
      const mockResult = { insertId: 456 };
      mockPool.query.mockResolvedValue([mockResult]);

      // Act
      const result = await bookingModel.createBooking(bookingData);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO bookings (user_id, vehicle_id, booking_type, status, amount, test_drive_datetime) VALUES (?,?,?,?,?,?)',
        [1, 2, 'test_drive', 'pending', 0, '2025-01-20T10:00:00']
      );
      expect(result).toBe(456);
    });

    test('should create booking with null datetime when not provided', async () => {
      // Arrange
      const bookingData = {
        user_id: 1,
        vehicle_id: 2,
        booking_type: 'purchase',
        amount: 50000,
      };
      
      const mockResult = { insertId: 789 };
      mockPool.query.mockResolvedValue([mockResult]);

      // Act
      const result = await bookingModel.createBooking(bookingData);

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO bookings (user_id, vehicle_id, booking_type, status, amount, test_drive_datetime) VALUES (?,?,?,?,?,?)',
        [1, 2, 'purchase', 'pending', 50000, null]
      );
      expect(result).toBe(789);
    });
  });

  describe('getUserBookingsByType function', () => {
    test('should retrieve test drive bookings for user', async () => {
      // Arrange
      const mockBookings = [
        {
          booking_id: 1,
          user_id: 1,
          vehicle_id: 2,
          booking_type: 'test_drive',
          status: 'pending',
          test_drive_datetime: '2025-01-20T10:00:00',
          vehicle_title: 'Test Vehicle 1',
          created_at: '2025-01-15T09:00:00',
        },
        {
          booking_id: 2,
          user_id: 1,
          vehicle_id: 3,
          booking_type: 'test_drive',
          status: 'approved',
          test_drive_datetime: '2025-01-21T14:00:00',
          vehicle_title: 'Test Vehicle 2',
          created_at: '2025-01-16T10:00:00',
        },
      ];
      
      mockPool.query.mockResolvedValue([mockBookings]);

      // Act
      const result = await bookingModel.getUserBookingsByType(1, 'test_drive');

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(
        `SELECT b.*, v.title AS vehicle_title 
         FROM bookings b 
         LEFT JOIN vehicles v ON v.vehicle_id = b.vehicle_id 
         WHERE b.user_id = ? AND b.booking_type = ? 
         ORDER BY b.created_at DESC`,
        [1, 'test_drive']
      );
      expect(result).toEqual(mockBookings);
    });

    test('should return empty array when user has no bookings', async () => {
      // Arrange
      mockPool.query.mockResolvedValue([[]]);

      // Act
      const result = await bookingModel.getUserBookingsByType(1, 'test_drive');

      // Assert
      expect(result).toEqual([]);
    });

    test('should retrieve purchase bookings for user', async () => {
      // Arrange
      const mockPurchases = [
        {
          booking_id: 3,
          user_id: 1,
          vehicle_id: 4,
          booking_type: 'purchase',
          status: 'confirmed',
          test_drive_datetime: null,
          vehicle_title: 'Purchased Vehicle',
          created_at: '2025-01-17T12:00:00',
        },
      ];
      
      mockPool.query.mockResolvedValue([mockPurchases]);

      // Act
      const result = await bookingModel.getUserBookingsByType(1, 'purchase');

      // Assert
      expect(mockPool.query).toHaveBeenCalledWith(
        `SELECT b.*, v.title AS vehicle_title 
         FROM bookings b 
         LEFT JOIN vehicles v ON v.vehicle_id = b.vehicle_id 
         WHERE b.user_id = ? AND b.booking_type = ? 
         ORDER BY b.created_at DESC`,
        [1, 'purchase']
      );
      expect(result).toEqual(mockPurchases);
    });
  });

  describe('Database error handling', () => {
    test('should handle database connection error in createBooking', async () => {
      // Arrange
      const bookingData = {
        user_id: 1,
        vehicle_id: 2,
        booking_type: 'test_drive',
        amount: 0,
        datetime: '2025-01-20T10:00:00',
      };
      
      mockPool.query.mockRejectedValue(new Error('Connection failed'));

      // Act & Assert
      await expect(bookingModel.createBooking(bookingData)).rejects.toThrow('Connection failed');
    });

    test('should handle database error in getUserBookingsByType', async () => {
      // Arrange
      mockPool.query.mockRejectedValue(new Error('Query failed'));

      // Act & Assert
      await expect(bookingModel.getUserBookingsByType(1, 'test_drive')).rejects.toThrow('Query failed');
    });

    test('should handle constraint violation error', async () => {
      // Arrange
      const bookingData = {
        user_id: 999, // Non-existent user
        vehicle_id: 2,
        booking_type: 'test_drive',
        amount: 0,
        datetime: '2025-01-20T10:00:00',
      };
      
      const constraintError = new Error('Foreign key constraint fails');
      constraintError.code = 'ER_NO_REFERENCED_ROW_2';
      mockPool.query.mockRejectedValue(constraintError);

      // Act & Assert
      await expect(bookingModel.createBooking(bookingData)).rejects.toThrow('Foreign key constraint fails');
    });
  });

  describe('Data validation scenarios', () => {
    test('should handle booking with special characters in datetime', async () => {
      // Arrange
      const bookingData = {
        user_id: 1,
        vehicle_id: 2,
        booking_type: 'test_drive',
        amount: 0,
        datetime: '2025-01-20T10:30:00.000Z', // ISO string with timezone
      };
      
      const mockResult = { insertId: 999 };
      mockPool.query.mockResolvedValue([mockResult]);

      // Act
      const result = await bookingModel.createBooking(bookingData);

      // Assert
      expect(result).toBe(999);
      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO bookings (user_id, vehicle_id, booking_type, status, amount, test_drive_datetime) VALUES (?,?,?,?,?,?)',
        [1, 2, 'test_drive', 'pending', 0, '2025-01-20T10:30:00.000Z']
      );
    });

    test('should handle very large booking amounts', async () => {
      // Arrange
      const bookingData = {
        user_id: 1,
        vehicle_id: 2,
        booking_type: 'purchase',
        amount: 999999999,
        datetime: null,
      };
      
      const mockResult = { insertId: 1000 };
      mockPool.query.mockResolvedValue([mockResult]);

      // Act
      const result = await bookingModel.createBooking(bookingData);

      // Assert
      expect(result).toBe(1000);
      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO bookings (user_id, vehicle_id, booking_type, status, amount, test_drive_datetime) VALUES (?,?,?,?,?,?)',
        [1, 2, 'purchase', 'pending', 999999999, null]
      );
    });
  });
});