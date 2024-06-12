import { vi } from 'vitest';

export const mockConsoleWarn = () => {
  const originalConsoleWarn = console.warn;
  const mockConsoleWarn: jest.MockedFunction<typeof console.warn> = vi.fn();

  beforeEach(() => {
    console.warn = mockConsoleWarn;
    mockConsoleWarn.mockClear();
  });
  afterEach(() => {
    console.warn = originalConsoleWarn;
  });

  return mockConsoleWarn;
};
export const mockConsoleError = () => {
  const originalConsoleError = console.error;
  const mockConsoleError: jest.MockedFunction<typeof console.error> = vi.fn();

  beforeEach(() => {
    console.error = mockConsoleError;
    mockConsoleError.mockClear();
  });
  afterEach(() => {
    console.error = originalConsoleError;
  });

  return mockConsoleError;
};
