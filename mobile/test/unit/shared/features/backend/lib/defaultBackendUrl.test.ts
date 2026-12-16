import { API_CONFIG } from '@/shared/features/backend/configs/apiConfig';
import { defaultBackendUrl } from '@/shared/features/backend/lib/defaultBackendUrl';

describe('defaultBackendUrl', () => {
	it('is the configured API address without its trailing slash', () => {
		expect(defaultBackendUrl()).toBe(API_CONFIG.BASE_URL.replace(/\/+$/u, ''));
	});
});
