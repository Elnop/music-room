import { readLocalBlob, sendApiRequest } from '@/shared/features/backend/lib/apiClient';
import { getBackendUrl } from '@test-support/mocks/shared/features/backend/lib/backendUrl';

jest.mock('@/shared/features/backend/lib/backendUrl', () =>
	require('@test-support/mocks/shared/features/backend/lib/backendUrl'),
);

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-constants', () => ({
	__esModule: true,
	default: { expoConfig: { version: '1.2.3' } },
}));

const fetchMock = jest.fn();

function jsonResponse(status: number, body: object): Response {
	return {
		ok: status >= 200 && status < 300,
		status,
		statusText: '',
		json: () => Promise.resolve(body),
		text: () => Promise.resolve(JSON.stringify(body)),
	} as unknown as Response;
}

beforeEach(() => {
	globalThis.fetch = fetchMock as unknown as typeof fetch;
	fetchMock.mockResolvedValue(jsonResponse(200, { success: true, data: { ok: true } }));
	jest.mocked(getBackendUrl).mockReturnValue('http://localhost:3000');
});

describe('sendApiRequest', () => {
	it('sends to the backend address with the client headers and the token', async () => {
		jest.mocked(getBackendUrl).mockReturnValue('http://192.168.1.20:3000');

		await sendApiRequest('/api/playlists', {}, 'session-token');

		const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
		expect(url).toBe('http://192.168.1.20:3000/api/playlists');
		expect(init.headers).toMatchObject({
			'X-Platform': expect.any(String),
			'X-Device-Model': expect.any(String),
			'X-App-Version': '1.2.3',
			Authorization: 'Bearer session-token',
		});
	});

	it('passes the request options through (signal)', async () => {
		const controller = new AbortController();

		await sendApiRequest('/api/soundcloud/stream?url=x', { signal: controller.signal });

		const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
		expect(init.signal).toBe(controller.signal);
	});

	it('sends JSON with a JSON Content-Type', async () => {
		const body = JSON.stringify({ bio: 'x' });

		await sendApiRequest('/api/profile', { method: 'PATCH', body });

		const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
		expect(init.headers).toMatchObject({ 'Content-Type': 'application/json' });
	});

	it('lets fetch set the multipart Content-Type of a FormData body', async () => {
		const form = new FormData();
		form.append('avatar', 'x');

		await sendApiRequest('/api/profile/avatar', {
			method: 'PUT',
			body: form,
			headers: { Authorization: 'Bearer token' },
		});

		const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
		const headers = init.headers as Record<string, string>;
		expect(headers['Content-Type']).toBeUndefined();
		expect(init.body).toBe(form);
		expect(headers).toMatchObject({
			Authorization: 'Bearer token',
			'X-Platform': expect.any(String),
			'X-App-Version': '1.2.3',
		});
	});
});

describe('readLocalBlob', () => {
	it('reads a blob: or data: URI', async () => {
		const image = { size: 3 };
		fetchMock.mockResolvedValue({ blob: () => Promise.resolve(image) });

		await expect(readLocalBlob('blob:http://localhost:8081/1')).resolves.toBe(image);
		await expect(readLocalBlob('data:image/jpeg;base64,AAAA')).resolves.toBe(image);
		expect(fetchMock).toHaveBeenCalledWith('blob:http://localhost:8081/1');
	});

	it('refuses a network URL without fetching it', async () => {
		await expect(readLocalBlob('http://example.com/a.jpg')).rejects.toThrow(
			'only reads blob: and data: URIs, got "http:"',
		);
		expect(fetchMock).not.toHaveBeenCalled();
	});
});
