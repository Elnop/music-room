import { createElement } from 'react';
import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { useUpdateMusicPreferencesMutation } from '@/domains/user/domains/profile/shared/features/profile/hooks/useProfileMutations';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import { createTestQueryClient } from '@test-support/createTestQueryClient';
import { privacyApi } from '@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/privacyApi';

jest.mock('@/domains/user/domains/profile/shared/features/profile/lib/privacyApi', () =>
	require('@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/privacyApi'),
);

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/domains/user/domains/profile/shared/features/profile/lib/profileApi', () =>
	require('@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/profileApi'),
);

jest.mock('@/domains/user/domains/profile/shared/features/profile/lib/sessionActions', () =>
	require('@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/sessionActions'),
);

describe('useUpdateMusicPreferencesMutation', () => {
	it('invalidates the similar profiles query after saving the genres', async () => {
		const client = createTestQueryClient();
		client.setQueryData(queryKeys.friends.recommendations(), {
			hasPreferences: false,
			profiles: [],
		});
		privacyApi.updateMusicPreferences.mockResolvedValue({ genres: ['rock'] } as never);
		function wrapper({ children }: { children: ReactNode }) {
			return createElement(QueryClientProvider, { client }, children);
		}
		const { result } = renderHook(() => useUpdateMusicPreferencesMutation(), { wrapper });

		await act(async () => {
			await result.current.mutateAsync({ genres: ['rock'] });
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(client.getQueryState(queryKeys.friends.recommendations())?.isInvalidated).toBe(true);
	});
});
