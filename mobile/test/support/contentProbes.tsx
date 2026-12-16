import { useContext } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { ContentColumnContext } from '@/shared/features/content-column/contentColumnConfig';
import { ContentWidthContext } from '@/shared/features/theme/configs/contentWidthConfig';

export function WidthProbe() {
	const { width } = useWindowDimensions();
	return <View testID={`width-${useContext(ContentWidthContext) ?? width}`} />;
}

export function ColumnProbe() {
	return <View testID={`column-${useContext(ContentColumnContext)}`} />;
}
