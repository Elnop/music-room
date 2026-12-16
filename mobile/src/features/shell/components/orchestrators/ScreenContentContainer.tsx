import React from 'react';
import { ContentFrame } from '@/features/shell/components/presenters/ContentFrame';
import { usePanelOpen } from '@/features/shell/hooks/usePanelOpen';
import type { ContentWidth } from '@/shared/features/theme/types/layoutTypes';

type ScreenContentContainerProps = {
	width: ContentWidth;
	besideSidebar: boolean;
	scrollsAtEdge: boolean;
	children: React.ReactNode;
};

export function ScreenContentContainer({
	width,
	besideSidebar,
	scrollsAtEdge,
	children,
}: ScreenContentContainerProps) {
	const panelOpen = usePanelOpen();
	return (
		<ContentFrame
			width={width}
			besideSidebar={besideSidebar}
			scrollsAtEdge={scrollsAtEdge}
			panelOpen={panelOpen}
		>
			{children}
		</ContentFrame>
	);
}
