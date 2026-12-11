import React from 'react';
import { TrackTableHeader } from '@/domains/playlists/domains/editor/features/detail/components/presenters/TrackTableHeader';

type DetailListHeaderProps = {
	header: React.ReactElement;
	table: boolean;
};

export function DetailListHeader({ header, table }: DetailListHeaderProps) {
	return (
		<>
			{header}
			{table && <TrackTableHeader />}
		</>
	);
}
