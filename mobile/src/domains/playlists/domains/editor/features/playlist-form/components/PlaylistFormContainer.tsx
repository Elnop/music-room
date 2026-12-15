import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import { usePlaylistForm } from '@/domains/playlists/domains/editor/features/playlist-form/hooks/usePlaylistForm';
import { PlaylistFormView } from '@/domains/playlists/domains/editor/features/playlist-form/components/presenters/PlaylistFormView';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type PlaylistFormOrchestratorProps = NativeStackScreenProps<AppRoutes, 'CreatePlaylist'>;

export function PlaylistFormContainer({ navigation, route }: PlaylistFormOrchestratorProps) {
	const form = usePlaylistForm(navigation, route.params?.playlistId);
	const bottomPadding = useBottomPadding();
	return <PlaylistFormView form={form} bottomPadding={bottomPadding} />;
}
