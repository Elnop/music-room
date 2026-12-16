import { API_CONFIG } from '@/shared/features/backend/configs/apiConfig';
import { FALLBACK_BACKEND_URL } from '@/shared/features/backend/configs/backendUrlConfig';
import { normalizeBackendUrl } from '@/shared/features/backend/lib/normalizeBackendUrl';

export function defaultBackendUrl(): string {
	return normalizeBackendUrl(API_CONFIG.BASE_URL) ?? FALLBACK_BACKEND_URL;
}
