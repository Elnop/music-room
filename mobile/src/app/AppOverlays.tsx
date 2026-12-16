import type { ComponentProps } from 'react';
import { Platform } from 'react-native';
import { KeyboardShortcuts } from '@/app/KeyboardShortcuts';
import { PlayerModalContainer } from '@/domains/playback/features/player-modal/components/orchestrators/PlayerModalContainer';
import { PlayerErrorToastContainer } from '@/domains/playback/features/player-modal/components/orchestrators/PlayerErrorToastContainer';

type AppOverlaysProps = {
	sheets: ComponentProps<typeof PlayerModalContainer>;
};

export function AppOverlays({ sheets }: AppOverlaysProps) {
	return (
		<>
			<PlayerModalContainer {...sheets} />
			<PlayerErrorToastContainer />
			{Platform.OS === 'web' && <KeyboardShortcuts />}
		</>
	);
}
