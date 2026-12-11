import { act, renderHook } from '@testing-library/react-native';
import { createStore } from 'zustand';
import { useSession } from '@/shared/features/backend/hooks/useSession';
import { registerAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);

function selectUserId(session: SessionView): string | null {
	return session.user?.id ?? null;
}

describe('useSession', () => {
	it('reads the registered session inside React and follows its changes', () => {
		const store = createStore<SessionView>(() => ({
			user: null,
			accessToken: null,
			isAuthenticated: false,
		}));
		registerAuthSession({
			store,
			isTokenExpiringSoon: () => false,
			refreshAccessToken: async () => true,
		});
		const { result } = renderHook(() => useSession(selectUserId));
		expect(result.current).toBeNull();

		act(() =>
			store.setState({
				user: { id: 'me' } as NonNullable<SessionView['user']>,
				accessToken: 'token',
				isAuthenticated: true,
			}),
		);

		expect(result.current).toBe('me');
	});
});
