import { jest } from '@jest/globals';
import { useSession } from '@test-support/mocks/shared/features/backend/hooks/useSession';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';

export function stubSession(state: Partial<SessionView>) {
	const view = state as SessionView;
	jest.mocked(useSession).mockImplementation(<T>(selector: (view: SessionView) => T) => {
		return selector(view);
	});
}
