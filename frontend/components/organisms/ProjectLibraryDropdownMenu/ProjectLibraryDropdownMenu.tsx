import { XMarkIcon } from '@heroicons/react/24/solid';
import DropdownMenuItem from 'components/molecules/DropdownMenuItem';
import DemoProjectIcon from 'public/folder-open-icon.svg';
import RenameMenuIcon from 'public/rename-menu-icon.svg';
import TrashMenuIcon from 'public/trash-menu-icon.svg';
import React from 'react';

export interface IProjectLibraryDropdownMenu {
	isRecentProjectItem?: boolean;
	onClickRename?: () => void;
	onClickDelete: () => void;
	onClickClose?: () => void;
	onClickMarkAsDemo?: () => void;
	onClickDuplicate?: () => void;
}

const ProjectLibraryDropdownMenu: React.FC<IProjectLibraryDropdownMenu> = ({
	isRecentProjectItem = false,
	onClickRename,
	onClickDelete,
	onClickClose,
	onClickMarkAsDemo,
	onClickDuplicate
}) => {
	isRecentProjectItem;

	return (
		<div
			className={`absolute z-10 bg-white rounded top-8 drop-shadow ${
				isRecentProjectItem ? 'w-36 right-0' : 'w-52 -left-10'
			}`}
		>
			{ onClickRename &&
			<DropdownMenuItem
				type="sidebar"
				title="Rename"
				onClick={onClickRename}
				icon={RenameMenuIcon}
				isFirst
			/>
			}
		<DropdownMenuItem
				type="sidebar"
				title="Delete"
				onClick={onClickDelete}
				icon={TrashMenuIcon}
				isLast={!onClickClose}
			/>
			{onClickDuplicate &&
			<DropdownMenuItem
				type="sidebar"
				title="Duplicate"
				onClick={onClickDuplicate}
				icon={DemoProjectIcon}
				isLast={!onClickClose}
			/>
			}
			{onClickMarkAsDemo &&
			<DropdownMenuItem
				type="sidebar"
				title="Make Demo"
				onClick={onClickMarkAsDemo}
				icon={DemoProjectIcon}
				isLast={!onClickClose}
			/>
			}
			{onClickClose && (
				<DropdownMenuItem
					type="sidebar"
					title="Close"
					onClick={onClickClose}
					icon={XMarkIcon}
					isLast
				/>
			)}
		</div>
	);
};

export default ProjectLibraryDropdownMenu;
