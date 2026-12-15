import { TEST_CACHE } from '@test-support/QueryConfig';
import React from 'react';
import { render } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

export function renderWithQuery(ui: React.ReactElement) {
	const client = new QueryClient({
		defaultOptions: {
			queries: { retry: false, ...TEST_CACHE },
			mutations: { retry: false, ...TEST_CACHE },
		},
	});
	const view = render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
	return { ...view, client };
}
