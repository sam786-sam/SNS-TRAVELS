// Test setup file
import { jest } from '@jest/globals';

// Mock fetch globally
global.fetch = jest.fn();

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock window.location
delete window.location;
window.location = {
  href: '',
  assign: jest.fn(),
  reload: jest.fn(),
};

// Mock console methods to reduce noise in tests
global.console.error = jest.fn();
global.console.log = jest.fn();

// Reset mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
  fetch.mockClear();
  localStorageMock.getItem.mockClear();
  localStorageMock.setItem.mockClear();
  localStorageMock.removeItem.mockClear();
  localStorageMock.clear.mockClear();
  window.location.assign.mockClear();
  window.location.reload.mockClear();
  console.error.mockClear();
  console.log.mockClear();
});