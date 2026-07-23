/**
 * Jest Test Setup — Phase 3A
 *
 * Shared configuration for all server-side tests.
 * Uses in-memory test doubles where needed.
 */

// Increase timeout for any async tests
jest.setTimeout(10000);

// Suppress console.log noise during tests (keep errors)
const originalLog = console.log;
const originalWarn = console.warn;
beforeAll(() => {
  console.log = jest.fn();
  console.warn = jest.fn();
});
afterAll(() => {
  console.log = originalLog;
  console.warn = originalWarn;
});
