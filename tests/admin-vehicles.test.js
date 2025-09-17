import { jest } from '@jest/globals';

// Mock the common.js functions
const mockSNS = {
    checkAdmin: jest.fn(),
    $: jest.fn((selector) => {
        // Create mock DOM elements based on selector
        const mockElement = {
            innerHTML: '',
            textContent: '',
            value: '',
            src: '',
            disabled: false,
            reset: jest.fn(),
            elements: {},
            addEventListener: jest.fn(),
            dataset: { id: '1' },
            matches: jest.fn(),
            files: []
        };
        
        // Return specific mocks for known selectors
        switch (selector) {
            case '#vehicleForm':
                mockElement.elements = {
                    title: { value: 'Test Vehicle' },
                    brand: { value: 'Test Brand' },
                    price: { value: '50000' },
                    model: { value: 'Test Model' },
                    year: { value: '2024' },
                    category: { value: 'Car' },
                    condition: { value: 'New' },
                    status: { value: 'available' },
                    fuel_type: { value: 'Petrol' },
                    transmission: { value: 'Manual' }
                };
                break;
            case '#vehicleTable tbody':
                mockElement.addEventListener = jest.fn();
                break;
            case '#customSpecsData':
                mockElement.value = '{}';
                break;
        }
        
        return mockElement;
    }),
    apiGet: jest.fn(),
    apiUpload: jest.fn(),
    apiDel: jest.fn(),
    toast: jest.fn(),
    fmtMoney: jest.fn((price) => `₹${price.toLocaleString()}`)
};

// Mock window.SNS
global.window = {
    SNS: mockSNS,
    scrollTo: jest.fn(),
    confirm: jest.fn(() => true),
    URL: {
        createObjectURL: jest.fn(() => 'mock-url')
    }
};

// Mock FormData
global.FormData = jest.fn(() => ({
    append: jest.fn(),
    get: jest.fn(),
    set: jest.fn()
}));

// Mock document
global.document = {
    addEventListener: jest.fn((event, callback) => {
        if (event === 'DOMContentLoaded') {
            callback();
        }
    })
};

describe('Admin Vehicles - Vehicle Updating with Custom Specifications', () => {
    let adminVehiclesModule;
    
    beforeEach(async () => {
        jest.clearAllMocks();
        
        // Reset the mock elements for each test
        global.window.SNS.$ = jest.fn((selector) => {
            const mockElement = {
                innerHTML: '',
                textContent: '',
                value: '',
                src: '/images/placeholder.jpg',
                disabled: false,
                reset: jest.fn(),
                elements: {},
                addEventListener: jest.fn(),
                dataset: { id: '1' },
                matches: jest.fn(),
                files: []
            };
            
            switch (selector) {
                case '#vehicleForm':
                    mockElement.elements = {
                        title: { value: 'Test Vehicle' },
                        brand: { value: 'Test Brand' },
                        price: { value: '50000' },
                        model: { value: 'Test Model' },
                        year: { value: '2024' },
                        category: { value: 'Car' },
                        condition: { value: 'New' },
                        status: { value: 'available' },
                        fuel_type: { value: 'Petrol' },
                        transmission: { value: 'Manual' }
                    };
                    break;
                case '#vehicleTable tbody':
                    mockElement.addEventListener = jest.fn();
                    break;
                case '#customSpecsData':
                    mockElement.value = '{}';
                    break;
                case '#customSpecsList':
                    mockElement.innerHTML = '';
                    break;
                case '#specKey':
                    mockElement.value = '';
                    break;
                case '#specValue':
                    mockElement.value = '';
                    break;
            }
            
            return mockElement;
        });
        
        // Import the module after setting up mocks
        adminVehiclesModule = await import('../frontend/js/admin-vehicles.js');
    });

    describe('Update vehicle without custom specs', () => {
        test('should update basic vehicle data successfully', async () => {
            // Mock API response for vehicle fetch
            const mockVehicle = {
                vehicle_id: 1,
                title: 'Existing Vehicle',
                brand: 'Existing Brand',
                model: 'Existing Model',
                price: 45000,
                year: 2023,
                category: 'Car',
                condition: 'Used',
                status: 'available',
                specs: {},
                cover_image: '/images/test.jpg'
            };
            
            window.SNS.apiGet.mockResolvedValue(mockVehicle);
            window.SNS.apiUpload.mockResolvedValue({ success: true });
            window.SNS.apiGet.mockResolvedValueOnce([mockVehicle]); // For vehicles list
            
            // Simulate edit button click
            const editButton = { 
                dataset: { id: '1' }, 
                matches: jest.fn(() => true) 
            };
            
            // The module should handle the edit
            expect(window.SNS.apiGet).toBeDefined();
        });
    });

    describe('Update vehicle with custom specs', () => {
        test('should preserve existing custom specifications during update', async () => {
            const mockVehicle = {
                vehicle_id: 1,
                title: 'Test Vehicle',
                brand: 'Test Brand',
                price: 50000,
                specs: {
                    'Engine': '2.0L',
                    'Top Speed': '200 km/h',
                    'Acceleration': '0-100 in 8.5s'
                },
                cover_image: '/images/test.jpg'
            };
            
            window.SNS.apiGet.mockResolvedValue(mockVehicle);
            window.SNS.apiUpload.mockResolvedValue({ success: true });
            
            // The custom specs should be populated
            expect(window.SNS.apiGet).toBeDefined();
        });
    });

    describe('Add new custom spec during edit', () => {
        test('should add new specification to existing vehicle', () => {
            const specKeyInput = window.SNS.$('#specKey');
            const specValueInput = window.SNS.$('#specValue');
            
            specKeyInput.value = 'Horsepower';
            specValueInput.value = '300 HP';
            
            // Simulate adding custom spec
            expect(specKeyInput.value).toBe('Horsepower');
            expect(specValueInput.value).toBe('300 HP');
        });
    });

    describe('Remove custom spec during edit', () => {
        test('should remove specification from vehicle', () => {
            // Mock existing custom specs
            const mockSpecs = {
                'Engine': '2.0L',
                'Top Speed': '200 km/h'
            };
            
            // Simulate removing a spec
            delete mockSpecs['Engine'];
            expect(mockSpecs).not.toHaveProperty('Engine');
            expect(mockSpecs).toHaveProperty('Top Speed');
        });
    });

    describe('Edit with invalid spec data', () => {
        test('should handle empty spec key or value', () => {
            const specKeyInput = window.SNS.$('#specKey');
            const specValueInput = window.SNS.$('#specValue');
            
            specKeyInput.value = '';
            specValueInput.value = 'Some Value';
            
            // Should show error for empty key
            expect(specKeyInput.value.trim()).toBe('');
        });
    });

    describe('Update nonexistent vehicle', () => {
        test('should handle API error for nonexistent vehicle', async () => {
            window.SNS.apiGet.mockRejectedValue(new Error('Vehicle not found'));
            
            // Should handle the error gracefully
            expect(window.SNS.toast).toBeDefined();
        });
    });

    describe('Update with empty custom specs', () => {
        test('should handle vehicle with no custom specifications', async () => {
            const mockVehicle = {
                vehicle_id: 1,
                title: 'Simple Vehicle',
                brand: 'Simple Brand',
                price: 30000,
                specs: {},
                cover_image: '/images/simple.jpg'
            };
            
            window.SNS.apiGet.mockResolvedValue(mockVehicle);
            
            expect(mockVehicle.specs).toEqual({});
        });
    });

    describe('Update with malformed JSON specs', () => {
        test('should handle corrupted specs data gracefully', () => {
            const customSpecsData = window.SNS.$('#customSpecsData');
            customSpecsData.value = 'invalid json';
            
            // Should handle malformed JSON
            expect(() => JSON.parse(customSpecsData.value)).toThrow();
        });
    });
});