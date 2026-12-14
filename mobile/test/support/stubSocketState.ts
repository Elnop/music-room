import { jest } from '@jest/globals';
import { useSocketState } from '@test-support/mocks/shared/features/backend/hooks/useSocketState';
import type { SocketState } from '@/shared/features/backend/types/socketTypes';

export function stubSocketState(state: Partial<SocketState>) {
	const view = state as SocketState;
	jest.mocked(useSocketState).mockImplementation(<T>(selector: (view: SocketState) => T) => {
		return selector(view);
	});
}
