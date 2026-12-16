import type { ComponentProps } from 'react';
import { PlanContainer } from '@/features/subscription/PlanContainer';
import { PlaylistPlaybackContainer } from '@/domains/playback/features/playlist-playback/PlaylistPlaybackContainer';
import { PlaylistDetailContainer } from '@/domains/playlists/domains/editor/features/detail/components/PlaylistDetailContainer';
import { TrackActionsSheet } from '@/app/TrackActionsSheet';

type PlaylistDetailScreenProps = Pick<
	ComponentProps<typeof PlaylistDetailContainer>,
	'navigation' | 'route'
>;

export function PlaylistDetailScreen(props: PlaylistDetailScreenProps) {
	return (
		<PlanContainer>
			{(plan) => (
				<PlaylistPlaybackContainer playlistId={props.route.params.id}>
					{(playback) => (
						<PlaylistDetailContainer
							{...props}
							premium={plan}
							TrackActionsSheet={TrackActionsSheet}
							playback={playback}
						/>
					)}
				</PlaylistPlaybackContainer>
			)}
		</PlanContainer>
	);
}
