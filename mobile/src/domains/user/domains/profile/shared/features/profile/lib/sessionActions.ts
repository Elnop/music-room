import type { SessionUser } from '@/shared/features/backend/types/sessionTypes';
import { getAuthSession } from '@/shared/features/backend/lib/authSession';

export async function logout(): Promise<void> {
	await getAuthSession()?.logout?.();
}

export async function setAvatarUrl(url: string | null): Promise<void> {
	await getAuthSession()?.setAvatarUrl?.(url);
}

export async function setUser(user: SessionUser): Promise<void> {
	await getAuthSession()?.setUser?.(user);
}
