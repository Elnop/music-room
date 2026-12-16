function pathOf(url: string) {
	return url.replace(/^[a-z]+:\/\/[^/]+/iu, '');
}

type Route = Response | ((body: unknown) => Response | Promise<Response>);

const pendingRejections = new Set<(reason: Error) => void>();

export function abortPendingFetches() {
	const abortError = new Error('Aborted by test teardown');
	abortError.name = 'AbortError';
	for (const reject of pendingRejections) reject(abortError);
	pendingRejections.clear();
}

function untilTeardown<T>(pending: Promise<T>): Promise<T> {
	return new Promise<T>((resolve, reject) => {
		pendingRejections.add(reject);
		pending.then(resolve, reject).finally(() => pendingRejections.delete(reject));
	});
}

export function mockFetchRoutes(routes: Record<string, Route>) {
	const fetchMock = jest.fn(async (url: string, init?: RequestInit) => {
		const key = `${init?.method ?? 'GET'} ${pathOf(url)}`;
		const route = routes[key];
		if (!route) throw new Error(`Unexpected request: ${key}`);
		const body = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
		return typeof route === 'function' ? untilTeardown(Promise.resolve(route(body))) : route;
	});
	globalThis.fetch = fetchMock as unknown as typeof fetch;
	function calls() {
		return fetchMock.mock.calls.map(([url, init]) => `${init?.method ?? 'GET'} ${pathOf(url)}`);
	}
	return { fetchMock, routes, calls };
}
