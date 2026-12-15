import type { Dispatch, SetStateAction } from 'react';
import type { ControlError } from '@/shared/features/control-error/controlErrorTypes';
import type { ListeningStatus } from '@/domains/playback/shared/features/player/types/listeningTypes';

export type PermissionChangedEvent = {
	ownerId: string;
	targetUserId: string;
	canControl: boolean;
};

export type ControllableIds = {
	userId: string;
	allDevices: boolean;
	ids: string[];
};

export type ControllableView = {
	allDevices: boolean;
	ids: string[];
	canControl: boolean;
};

export type ControlEventHandlers = {
	handlePermissionChanged: (data: PermissionChangedEvent) => void;
	handleControlError: (err: ControlError) => void;
};

export type ListeningState = {
	statuses: ListeningStatus[];
	isLoading: boolean;
	error: string | null;
};

export type SetListening = Dispatch<SetStateAction<ListeningState>>;
