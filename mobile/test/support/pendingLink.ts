import { keepPendingLink, takePendingLink } from '@/features/shell/lib/pendingLink';

export function readPendingLink() {
	return takePendingLink();
}

export function discardPendingLink() {
	takePendingLink();
}

export function setPendingLink(path: string) {
	keepPendingLink(path);
}
