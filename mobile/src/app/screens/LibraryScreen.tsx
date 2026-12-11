import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LibraryContainer } from '@/domains/playlists/domains/browse/features/library/components/LibraryContainer';
import { PlanContainer } from '@/features/subscription/PlanContainer';
import { PlaylistCardMenuContainer } from '@/domains/playlists/domains/editor/features/card-menu/PlaylistCardMenuContainer';
import type { PlaylistStackParamList } from '@/domains/playlists/shared/features/playlist/playlistTypes';

type LibraryScreenProps = NativeStackScreenProps<PlaylistStackParamList, 'Playlists'>;

export function LibraryScreen(props: LibraryScreenProps) {
	return (
		<PlanContainer>
			{(plan) => (
				<PlaylistCardMenuContainer navigation={props.navigation} premium={plan}>
					{(actionsFor) => <LibraryContainer {...props} onPlaylistActions={actionsFor} />}
				</PlaylistCardMenuContainer>
			)}
		</PlanContainer>
	);
}
