import type { ReactNode } from 'react';
import { Text } from '@/shared/theme/components/Text';

type LabelTextProps = { children: ReactNode };

export function LabelText({ children }: LabelTextProps) {
	return <Text>{children}</Text>;
}
