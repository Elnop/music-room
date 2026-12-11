import { createStore } from 'zustand';
import { ApiError } from '@/shared/features/backend/lib/ApiError';
import { apiRequest } from '@/shared/features/backend/lib/apiRequest';
import { sendApiRequest } from '@test-support/mocks/shared/features/backend/lib/apiClient';
import { registerAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';

jest.mock('@/shared/features/backend/lib/apiClient', () =>
	require('@test-support/mocks/shared/features/backend/lib/apiClient'),
);

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);

function jsonResponse(status: number, body: object): Response {
	return {
		ok: status >= 200 && status < 300,
		status,
		statusText: '',
		json: () => Promise.resolve(body),
		text: () => Promise.resolve(JSON.stringify(body)),
	} as unknown as Response;
}

let sessionToken = 'session-token';
const refreshAccessToken = jest.fn<Promise<boolean>, []>();

beforeEach(() => {
	sessionToken = 'session-token';
	refreshAccessToken.mockImplementation(async () => {
		sessionToken = 'refreshed-token';
		return true;
	});
	registerAuthSession({
		store: {
			...createStore<SessionView>(() => ({
				user: null,
				accessToken: null,
				isAuthenticated: true,
			})),
			getState: () => ({ user: null, accessToken: sessionToken, isAuthenticated: true }),
		},
		isTokenExpiringSoon: () => false,
		refreshAccessToken,
	});
	jest
		.mocked(sendApiRequest)
		.mockResolvedValue(jsonResponse(200, { success: true, data: { ok: true } }));
});

describe('apiRequest errors', () => {
	it('exposes the HTTP status on errors', async () => {
		jest.mocked(sendApiRequest).mockResolvedValue(
			jsonResponse(404, {
				success: false,
				error: { message: 'Track stream not available', code: 'STREAM_NOT_FOUND' },
			}),
		);

		const error = await apiRequest('/api/soundcloud/stream?url=x').catch((e: unknown) => e);

		expect(error).toBeInstanceOf(ApiError);
		expect(error).toMatchObject({ status: 404, code: 'STREAM_NOT_FOUND' });
	});

	it('reads the details, why and fix of the backend error format', async () => {
		jest.mocked(sendApiRequest).mockResolvedValue(
			jsonResponse(429, {
				success: false,
				error: {
					message: 'Too many requests. Please try again later.',
					code: 'RATE_LIMIT_EXCEEDED',
					details: { retryAfter: '2026-01-01T00:00:00.000Z' },
					why: 'Rate limit reached',
					fix: 'Wait for retryAfter',
				},
				meta: { timestamp: '2026-01-01T00:00:00.000Z' },
			}),
		);

		const error = await apiRequest('/api/auth/login').catch((e: unknown) => e);

		expect(error).toMatchObject({
			message: 'Too many requests. Please try again later.',
			code: 'RATE_LIMIT_EXCEEDED',
			status: 429,
			details: { retryAfter: '2026-01-01T00:00:00.000Z' },
			why: 'Rate limit reached',
			fix: 'Wait for retryAfter',
		});
	});

	it('keeps the HTTP status when a 2xx body reports a failure', async () => {
		jest
			.mocked(sendApiRequest)
			.mockResolvedValue(
				jsonResponse(200, { success: false, error: { message: 'Nope', code: 'SOME_CODE' } }),
			);

		const error = await apiRequest('/api/playlists').catch((e: unknown) => e);

		expect(error).toBeInstanceOf(ApiError);
		expect(error).toMatchObject({ status: 200, code: 'SOME_CODE', message: 'Nope' });
	});
});

describe('apiRequest with a signed-in session', () => {
	it('sends the session token', async () => {
		await expect(apiRequest('/api/friends')).resolves.toStrictEqual({ ok: true });

		expect(sendApiRequest).toHaveBeenCalledWith('/api/friends', {}, 'session-token');
	});

	it('refreshes the session token on a 401 and retries', async () => {
		jest
			.mocked(sendApiRequest)
			.mockResolvedValueOnce(
				jsonResponse(401, { success: false, error: { code: 'INVALID_TOKEN' } }),
			)
			.mockResolvedValueOnce(jsonResponse(200, { success: true, data: [] }));

		await expect(apiRequest('/api/friends')).resolves.toStrictEqual([]);

		expect(refreshAccessToken).toHaveBeenCalledTimes(1);
		expect(sendApiRequest).toHaveBeenNthCalledWith(1, '/api/friends', {}, 'session-token');
		expect(sendApiRequest).toHaveBeenNthCalledWith(2, '/api/friends', {}, 'refreshed-token');
	});
});
