import { EllipsisHorizontalIcon } from '@heroicons/react/24/solid';
import CollapsibleMenu from 'components/molecules/CollapsibleMenu';
import IconImage from 'components/molecules/IconImage';
import SideBarButton from 'components/molecules/SideBarButton';
import SidebarDropdownMenu from 'components/organisms/SidebarDropdownMenu';
import { useRouter } from 'next/router';
import folderCloseIcon from 'public/folder-close-icon.svg';
import folderOpenIcon from 'public/folder-open-icon.svg';
import sixDotsIcon from 'public/six-dots-icon.svg';
import React, { useState } from 'react';
import LinesEllipsis from 'react-lines-ellipsis';
import { Tooltip } from 'react-tooltip';

export interface IExperimentSideMenuFolder {
	id: number;
	name: string;
	isActive: boolean;
	showChildren: boolean;
	onClick: (id: number) => void;
	onRenameFolder: (id: number, name: string) => void;
	onDeleteFolder: (id: number, name: string) => void;
}

const ExperimentSideMenuFolder: React.FC<IExperimentSideMenuFolder> = ({
	id,
	name,
	isActive,
	showChildren,
	onClick,
	onRenameFolder,
	onDeleteFolder,
}) => {
	const router = useRouter();
	const projectId = Number(router.query.projectId);
	const [isHoverIcon, setIsHoverIcon] = useState(false);

	const containerClass = isActive ? 'bg-gray-1000' : 'bg-gray-900';

	const sixDotsIconColor =
		'text-transparent stroke-transparent fill-transparent group-hover/sidemenu:stroke-white group-hover/sidemenu:text-white group-hover/sidemenu:fill-white';

	const folderIconColor = isActive
		? 'text-primary stroke-transparent fill-primary group-hover/sidemenu:fill-white group-hover/sidemenu:text-white'
		: 'text-gray-500 stroke-transparent fill-gray-500 group-hover/sidemenu:fill-white group-hover/sidemenu:text-white';

	const textColor = isActive
		? 'text-primary group-hover/sidemenu:text-white'
		: 'text-gray-500 group-hover/sidemenu:text-white';

	const threeDotsIconColor =
		'text-gray-500 stroke-gray-500 fill-gray-500 group-hover/sidemenu:stroke-white group-hover/sidemenu:text-white group-hover/sidemenu:fill-white';

	const handleClick = (id: number) => {
		if (!isHoverIcon) {
			onClick(id);
		}
	};

	const onClickAddNewExperimentFolder = () => {
		router.push(`/project/${projectId}/folder/${id}/options`);
	};

	const handleClickRename = () => {
		onRenameFolder(id, name);
	};
	const handleClickDelete = () => {
		onDeleteFolder(id, name);
	};
	

	return (
		<SideBarButton
			className={containerClass}
			onClick={handleClick}
			id={id}
			ignoreBorder={showChildren}
			ignoreHover={isHoverIcon}
		>
			<div className="flex grow justify-between min-h-[2rem]">
				<div className="flex items-center w-full mr-3">
					<div>
						<IconImage
							className={sixDotsIconColor}
							icon={sixDotsIcon}
							iconSize={18}
						/>
					</div>
					<div className="flex py-1 rounded group-[.open]/collapsible:bg-gray-1000">
						<IconImage
							className={folderIconColor}
							icon={showChildren ? folderOpenIcon : folderCloseIcon}
							iconSize={25}
						/>
					</div>
					<div
						className="flex w-full grow "
						data-tooltip-id={`folder-tooltip-${id}`}
						data-tooltip-content={name}
					>
						{/* @ts-ignore */}
						<LinesEllipsis
							ellipsis=' ...'
							className={`ml-2 text-xs text-left ${textColor} w-full`}
							text={name}
							maxLine={2}
							trimRight
							basedOn='words'
						/>
					</div>
				</div>
			</div>
			<CollapsibleMenu
				className="ml-6"
				trigger={
					<div
						className={`
							flex p-1 rounded group-[.open]/collapsible:bg-gray-1000 mr-1
						${isHoverIcon ? 'bg-primary' : ''}`}
						onMouseEnter={() => setIsHoverIcon(true)}
						onMouseLeave={() => setIsHoverIcon(false)}
					>
						<IconImage
							className={threeDotsIconColor}
							icon={EllipsisHorizontalIcon}
							iconSize={18}
						/>
					</div>
				}
				onMouseEnter={() => setIsHoverIcon(true)}
				onMouseLeave={() => setIsHoverIcon(false)}
			>
				<span
					onMouseEnter={() => setIsHoverIcon(true)}
					onMouseLeave={() => setIsHoverIcon(false)}
				>
					<SidebarDropdownMenu
						isChild={false}
						onClickAddNewDesign={onClickAddNewExperimentFolder}
						onClickRename={handleClickRename}
						onClickDelete={handleClickDelete}
					/>
				</span>
			</CollapsibleMenu>
			<Tooltip className="z-10" id={`folder-tooltip-${id}`} place={'bottom'} />
		</SideBarButton>
	);
};

export default ExperimentSideMenuFolder;
