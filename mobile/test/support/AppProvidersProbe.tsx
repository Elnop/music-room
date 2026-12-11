import { useContext } from 'react';
import { View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { ThemeContext } from '@/shared/features/theme/configs/themeContextConfig';

type AppProvidersProbeProps = { onClient: (client: unknown) => void };

export function AppProvidersProbe({ onClient }: AppProvidersProbeProps) {
	onClient(useQueryClient());
	const themeName = useContext(ThemeContext)?.theme.name;
	return <View testID={`theme-${themeName}`} />;
}
