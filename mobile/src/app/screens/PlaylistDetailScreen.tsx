import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PlanContainer } from '@/features/subscription/PlanContainer';
import { PlaylistPlaybackContainer } from '@/domains/playback/features/playlist-playback/PlaylistPlaybackContainer';
import { PlaylistDetailContainer } from '@/domains/playlists/domains/editor/features/detail/components/PlaylistDetailContainer';
import { TrackActionsSheet } from '@/app/TrackActionsSheet';
import type { PlaylistStackParamList } from '@/domains/playlists/shared/features/playlist/playlistTypes';

type PlaylistDetailScreenProps = NativeStackScreenProps<PlaylistStackParamList, 'PlaylistDetail'>;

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
