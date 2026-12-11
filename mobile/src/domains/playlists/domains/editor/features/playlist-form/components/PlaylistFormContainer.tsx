import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import type { PlaylistStackParamList } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { usePlaylistForm } from '@/domains/playlists/domains/editor/features/playlist-form/hooks/usePlaylistForm';
import { PlaylistFormView } from '@/domains/playlists/domains/editor/features/playlist-form/components/presenters/PlaylistFormView';

type PlaylistFormOrchestratorProps = NativeStackScreenProps<
	PlaylistStackParamList,
	'CreatePlaylist'
>;

export function PlaylistFormContainer({ navigation, route }: PlaylistFormOrchestratorProps) {
	const form = usePlaylistForm(navigation, route.params?.playlistId);
	const bottomPadding = useBottomPadding();
	return <PlaylistFormView form={form} bottomPadding={bottomPadding} />;
}
