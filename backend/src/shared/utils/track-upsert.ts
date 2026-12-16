import { z } from 'zod';
import { supabaseAdmin } from '@/shared/config/supabase.js';
import { AppError } from '@/shared/middleware/error-handler.js';
import { logger } from '@/shared/utils/logger.js';
import type { Tables } from '@/shared/types/supabase.generated.js';

const emptyToUndefined = (value?: string) => (value === '' ? undefined : value);

/** `trackUri` is the SoundCloud permalink URL, never a stream URL. */
export const addTrackSchema = z.object({
	trackUri: z.string().min(1).max(500),
	title: z.string().min(1).max(200),
	artist: z.string().min(1).max(200),
	album: z.string().max(200).optional().transform(emptyToUndefined),
	albumArt: z.string().optional().transform(emptyToUndefined).pipe(z.url().optional()),
	durationMs: z.number().int().positive(),
	previewUrl: z.string().optional().transform(emptyToUndefined).pipe(z.url().optional()),
});

export type TrackUpsertInput = z.input<typeof addTrackSchema>;

export async function upsertTrack(track: TrackUpsertInput): Promise<Tables<'tracks'>> {
	const { error: insertError } = await supabaseAdmin.from('tracks').upsert(
		{
			track_uri: track.trackUri,
			title: track.title,
			artist: track.artist,
			album: track.album,
			album_art: track.albumArt,
			duration_ms: track.durationMs,
			preview_url: track.previewUrl,
		},
		{ onConflict: 'track_uri', ignoreDuplicates: true }
	);
	if (insertError) return failTrackAdd(insertError, track.trackUri);
	const { data, error } = await supabaseAdmin
		.from('tracks')
		.select()
		.eq('track_uri', track.trackUri)
		.single();
	if (error) return failTrackAdd(error, track.trackUri);
	return data;
}

function failTrackAdd(error: unknown, trackUri: string): never {
	logger.error('Failed to upsert track', { error, trackUri });
	throw new AppError(500, 'Failed to add track', 'TRACK_ADD_ERROR');
}
