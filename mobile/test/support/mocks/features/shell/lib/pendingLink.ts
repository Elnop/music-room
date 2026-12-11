import type * as Real from '@/features/shell/lib/pendingLink';

let pendingPath: string | null = null;

export function keepPendingLink(path: string): void {
	pendingPath = path;
}

export function takePendingLink(): string | null {
	const path = pendingPath;
	pendingPath = null;
	return path;
}

keepPendingLink satisfies typeof Real.keepPendingLink;
takePendingLink satisfies typeof Real.takePendingLink;
