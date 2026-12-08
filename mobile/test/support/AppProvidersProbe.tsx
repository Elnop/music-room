import { useQueryClient } from '@tanstack/react-query';
import { Text } from '@/shared/theme/components/Text';
import { useTheme } from '@/shared/theme/hooks/useTheme';

type AppProvidersProbeProps = { onClient: (client: unknown) => void };

export function AppProvidersProbe({ onClient }: AppProvidersProbeProps) {
	onClient(useQueryClient());
	const { theme } = useTheme();
	return <Text>{theme.name}</Text>;
}
