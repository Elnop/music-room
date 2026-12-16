import { useStore } from 'zustand';
import { sessionStore } from '@/shared/features/backend/lib/authSession';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';

export function useSession<T>(selector: (session: SessionView) => T): T {
	return useStore(sessionStore(), selector);
}
