import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import * as tracksApi from '@/features/playlists/features/editor/shared/features/track-edits/lib/tracksApi';
import type { PlaylistWithTracks } from '@/features/playlists/shared/features/playlist/playlistTypes';
import type { AddQueueItemBody } from '@/shared/features/playback/types/playbackTypes';
import { reloadIfOnScreen } from '@/features/playlists/shared/features/playlist/lib/playlistCache';
import { settleTrackEvent } from '@/features/playlists/features/editor/shared/features/track-edits/lib/settleTrackEvent';

export async function addTrack(
	client: QueryClient,
	playlistId: string,
	track: AddQueueItemBody,
): Promise<void> {
	const result = await tracksApi.addTrack(playlistId, track);
	await settleTrackEvent(client, {
		playlistId,
		tracksVersion: result.tracksVersion,
		rebalanced: result.rebalanced,
		event: 'track_added',
		track: result.track,
	});
}

export async function removeTrack(
	client: QueryClient,
	playlistId: string,
	trackId: string,
): Promise<void> {
	client.setQueryData<PlaylistWithTracks>(queryKeys.playlists.detail(playlistId), (playlist) =>
		playlist ? { ...playlist, tracks: playlist.tracks.filter((t) => t.id !== trackId) } : playlist,
	);
	try {
		const result = await tracksApi.removeTrack(playlistId, trackId);
		await settleTrackEvent(client, {
			playlistId,
			tracksVersion: result.tracksVersion,
			rebalanced: false,
			event: 'track_removed',
			trackId,
		});
	} catch (error) {
		await reloadIfOnScreen(client, playlistId);
		throw error;
	}
}
