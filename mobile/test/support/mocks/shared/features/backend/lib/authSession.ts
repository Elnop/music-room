import { createStore } from 'zustand';
import type { StoreApi } from 'zustand';
import type * as Real from '@/shared/features/backend/lib/authSession';
import type { AuthSession, SessionView } from '@/shared/features/backend/types/sessionTypes';

const signedOut = createStore<SessionView>(() => ({
	user: null,
	accessToken: null,
	isAuthenticated: false,
}));

let authSession: AuthSession | null = null;

export function registerAuthSession(session: AuthSession): void {
	authSession = session;
}

export function getAuthSession(): AuthSession | null {
	return authSession;
}

export function sessionStore(): StoreApi<SessionView> {
	return authSession?.store ?? signedOut;
}

export function getSession(): SessionView {
	return sessionStore().getState();
}

registerAuthSession satisfies typeof Real.registerAuthSession;
getAuthSession satisfies typeof Real.getAuthSession;
sessionStore satisfies typeof Real.sessionStore;
getSession satisfies typeof Real.getSession;
