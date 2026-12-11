import { notifySessionEnd } from '@/shared/features/backend/lib/sessionEnd';

export function endSession() {
	notifySessionEnd();
}
