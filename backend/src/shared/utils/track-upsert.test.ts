import { beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({
	upsert: vi.fn(),
	single: vi.fn(),
}));

vi.mock('@/shared/config/supabase.js', () => ({
	supabaseAdmin: {
		from: () => ({
			upsert: m.upsert,
			select: () => ({ eq: () => ({ single: m.single }) }),
		}),
	},
}));
vi.mock('@/shared/utils/logger.js', () => ({ logger: { error: vi.fn() } }));

const { upsertTrack } = await import('@/shared/utils/track-upsert.js');

const input = {
	trackUri: 'https://soundcloud.com/a/b',
	title: 'Forged',
	artist: 'Forger',
	durationMs: 1000,
};

describe('upsertTrack', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		m.upsert.mockResolvedValue({ error: null });
		m.single.mockResolvedValue({ data: { id: 't1', title: 'Original' }, error: null });
	});

	it('never overwrites an existing track row with client metadata', async () => {
		const row = await upsertTrack(input);

		expect(m.upsert).toHaveBeenCalledWith(expect.objectContaining({ track_uri: input.trackUri }), {
			onConflict: 'track_uri',
			ignoreDuplicates: true,
		});
		expect(row).toEqual({ id: 't1', title: 'Original' });
	});
});
