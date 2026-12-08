import type { AdvertiseFailure } from '@/features/events/features/detail/eventDetailTypes';

export class AdvertiseError extends Error {
	readonly reason: AdvertiseFailure;

	constructor(reason: AdvertiseFailure, cause?: unknown) {
		super(`Beacon advertising failed: ${reason}`, { cause });
		this.reason = reason;
	}
}
