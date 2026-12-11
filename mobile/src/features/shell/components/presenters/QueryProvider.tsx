import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { queryDefaults } from '@/features/shell/lib/queryDefaults';
import { onSessionEnd } from '@/shared/features/backend/lib/sessionEnd';

type QueryProviderProps = {
	children: React.ReactNode;
	client?: QueryClient | undefined;
};

export function QueryProvider({ children, client }: QueryProviderProps) {
	const [queryClient] = useState(
		() => client ?? new QueryClient({ defaultOptions: queryDefaults() }),
	);

	useEffect(() => {
		const unsubscribe = onSessionEnd(() => queryClient.clear());
		return () => {
			unsubscribe();
		};
	}, [queryClient]);

	return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
