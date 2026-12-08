import { useContentColumn } from '@/shared/content-column/useContentColumn';
import { Text } from '@/shared/theme/components/Text';
import { useContentWidth } from '@/shared/theme/hooks/useContentWidth';

export function WidthProbe() {
	return <Text>{useContentWidth()}</Text>;
}

export function ColumnProbe() {
	return <Text>{JSON.stringify(useContentColumn())}</Text>;
}
