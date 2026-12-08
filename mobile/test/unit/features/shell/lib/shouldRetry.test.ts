import { createTestApiError } from '@test-support/createTestApiError';
import { shouldRetry } from '@/features/shell/lib/shouldRetry';

describe('shouldRetry', () => {
	it('never retries a 4xx', () => {
		expect(shouldRetry(0, createTestApiError(404))).toBe(false);
		expect(shouldRetry(0, createTestApiError(403))).toBe(false);
	});

	it('retries a 5xx or a network error, twice at most', () => {
		const serverError = createTestApiError(500);
		const networkError = createTestApiError();

		expect(shouldRetry(0, serverError)).toBe(true);
		expect(shouldRetry(1, networkError)).toBe(true);
		expect(shouldRetry(2, serverError)).toBe(false);
	});

	it('retries an unknown error', () => {
		expect(shouldRetry(0, new Error('boom'))).toBe(true);
	});
});
