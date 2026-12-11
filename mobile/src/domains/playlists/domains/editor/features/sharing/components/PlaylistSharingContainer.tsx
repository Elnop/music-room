import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PlaylistStackParamList } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { usePlaylistSharing } from '@/domains/playlists/domains/editor/features/sharing/hooks/usePlaylistSharing';
import { SharingView } from '@/domains/playlists/domains/editor/features/sharing/components/presenters/SharingView';

type PlaylistSharingOrchestratorProps = NativeStackScreenProps<
	PlaylistStackParamList,
	'PlaylistSharing'
>;

export function PlaylistSharingContainer({ route }: PlaylistSharingOrchestratorProps) {
	const sharing = usePlaylistSharing(route.params.playlistId);
	return <SharingView sharing={sharing} />;
}
