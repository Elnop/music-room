import React from 'react';
import { render } from '@testing-library/react-native';
import { createTestQueryClient } from '@test-support/createTestQueryClient';
import { QueryClientProvider } from '@tanstack/react-query';

export function renderWithClient(ui: React.ReactElement, client = createTestQueryClient()) {
	function wrap(element: React.ReactElement) {
		return <QueryClientProvider client={client}>{element}</QueryClientProvider>;
	}
	const view = render(wrap(ui));
	return { ...view, client, rerender: (next: React.ReactElement) => view.rerender(wrap(next)) };
}
