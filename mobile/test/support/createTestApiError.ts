import { ApiError } from '@/shared/features/backend/lib/ApiError';

export function createTestApiError(status?: number) {
	return new ApiError(
		'Failed',
		status === undefined ? 'NETWORK_ERROR' : 'HTTP_ERROR',
		undefined,
		status,
	);
}
