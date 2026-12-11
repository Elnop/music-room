import { useContentColumn } from '@/shared/features/content-column/useContentColumn';
import { Text } from '@/shared/features/theme/components/Text';
import { useContentWidth } from '@/shared/features/theme/hooks/useContentWidth';

export function WidthProbe() {
	return <Text>{useContentWidth()}</Text>;
}

export function ColumnProbe() {
	return <Text>{JSON.stringify(useContentColumn())}</Text>;
}
