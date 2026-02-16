import { ArrowPathIcon } from '@heroicons/react/24/solid';
import DropdownMenuItem from 'components/molecules/DropdownMenuItem';
import ChildIcon from 'public/child-icon.svg';
import ExperimentIcon from 'public/experiment-icon.svg';
import FavouriteMenuIcon from 'public/favourite-menu-icon.svg';
import RenameMenuIcon from 'public/rename-menu-icon.svg';
import TrashMenuIcon from 'public/trash-menu-icon.svg';
import React from 'react';

export interface ISidebarDropdownMenu {
	isChild: boolean;
	onClickAddNewDesign?: () => void;
	onClickDuplicateExperimentDesign?: () => void;
	onClickFavourite?: () => void;
	onClickRename: () => void;
	onClickDelete: () => void;
	onClickMoveDesign?: () => void;
}

const SidebarDropdownMenu: React.FC<ISidebarDropdownMenu> = ({
	isChild,
	onClickAddNewDesign = () => {},
	onClickDuplicateExperimentDesign = () => {},
	onClickFavourite = () => {},
	onClickRename,
	onClickDelete,
	onClickMoveDesign = () => {},
}) => {
	return (
		<div className="absolute left-0 z-10 bg-white rounded w-52 top-8 drop-shadow">
			{!isChild && (
				<DropdownMenuItem
					type="sidebar"
					title="Add New Design"
					onClick={onClickAddNewDesign}
					icon={ChildIcon}
					isFirst
				/>
			)}
			{isChild && (
				<>
					<DropdownMenuItem
						type="sidebar"
						title="Duplicate"
						onClick={onClickDuplicateExperimentDesign}
						icon={ExperimentIcon}
						isFirst={isChild}
					/>
					<DropdownMenuItem
						type="sidebar"
						title="Favourite"
						onClick={onClickFavourite}
						icon={FavouriteMenuIcon}
					/>
					<DropdownMenuItem
						type="sidebar"
						title="Move to Another Folder"
						onClick={onClickMoveDesign}
						icon={ArrowPathIcon}
					/>
				</>
			)}
			<DropdownMenuItem
				type="sidebar"
				title="Rename"
				onClick={onClickRename}
				icon={RenameMenuIcon}
			/>
			<DropdownMenuItem
				type="sidebar"
				title="Delete"
				onClick={onClickDelete}
				icon={TrashMenuIcon}
				isLast
			/>
		</div>
	);
};

export default SidebarDropdownMenu;
