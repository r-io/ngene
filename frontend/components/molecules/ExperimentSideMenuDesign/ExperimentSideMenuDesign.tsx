import {
	CheckIcon,
	ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { EllipsisHorizontalIcon, StarIcon } from '@heroicons/react/24/solid';
import Text from 'components/atoms/Text';
import CollapsibleMenu from 'components/molecules/CollapsibleMenu';
import IconImage from 'components/molecules/IconImage';
import SideBarButton from 'components/molecules/SideBarButton';
import SidebarDropdownMenu from 'components/organisms/SidebarDropdownMenu';
import childIcon from 'public/child-icon.svg';
import importDesignIcon from 'public/import-design-icon.svg';
import loadingCircleIcon from 'public/loading-circle-icon.svg';
import sixDotsIcon from 'public/six-dots-icon.svg';
import React, { useEffect, useState } from 'react';
import LinesEllipsis from 'react-lines-ellipsis';
import { Tooltip } from 'react-tooltip';
import { useGetExperimentNamesByFolderIdMutation } from 'redux/api/experimentAPI';
import { IExperimentStatus } from 'types/Experiment';

export interface IExperimentSideMenuDesign {
	onClick: (folderId: number, id: number) => void;
	id: number;
	folderId: number;
	name: string;
	isFolderActive: boolean;
	isActive: boolean;
	version?: number;
	status: IExperimentStatus;
	type: 'script' | 'result';
	favourite: boolean;
	onDuplicateDesign: (id: number, folderId: number, name: string) => void;
	onFavouriteDesign: (id: number) => void;
	onRenameDesign: (id: number, folderId: number, name: string) => void;
	onDeleteDesign: (id: number, folderId: number, name: string) => void;
	onMoveDesign: (id: number) => void;
}


const ExperimentSideMenuDesign: React.FC<IExperimentSideMenuDesign> = ({
	onClick,
	id,
	folderId,
	name,
	isFolderActive,
	isActive,
	status,
	type,
	favourite,
	version,
	onDuplicateDesign,
	onFavouriteDesign,
	onRenameDesign,
	onDeleteDesign,
	onMoveDesign,
}) => {
	const [getExperimentNamesByFolderId, { data }] =
		useGetExperimentNamesByFolderIdMutation();
	const [isHoverIcon, setIsHoverIcon] = useState(false);

	const containerClass = isFolderActive ? 'bg-gray-1000' : 'bg-gray-900';

	const sixDotsIconColor =
		'text-transparent stroke-transparent fill-transparent group-hover/sidemenu:stroke-white group-hover/sidemenu:text-white group-hover/sidemenu:fill-white';

	const iconColor = isActive
		? 'text-primary stroke-primary group-hover/sidemenu:stroke-white group-hover/sidemenu:text-white'
		: 'text-gray-500 stroke-gray-500 group-hover/sidemenu:stroke-white group-hover/sidemenu:text-white';

	const textColor = isActive
		? 'text-primary group-hover/sidemenu:text-white'
		: 'text-gray-500 group-hover/sidemenu:text-white';

	const rightIcon = favourite
		? StarIcon
		: type === 'result'
		? importDesignIcon
		: status === 'loading'
		? loadingCircleIcon
		: status === 'success' || status === 'success_new' || status === 'stopped'
		? CheckIcon
		: status === 'warning' || status === 'error'
		? ExclamationTriangleIcon
		: null;

	const rightIconClass =
		status === 'success_new' ||
		status === 'success' ||
		status === 'stopped' ||
		favourite
			? 'text-blue stroke-blue'
			: status === 'loading'
			? 'animate-spin fill-gray-500'
			: 'text-gray-500 stroke-gray-500 group-hover/sidemenu:stroke-white group-hover/sidemenu:text-white';

	const threeDotsIconColor =
		'text-gray-500 stroke-gray-500 fill-gray-500 group-hover/sidemenu:stroke-white group-hover/sidemenu:text-white group-hover/sidemenu:fill-white';

	const handleClick = (id: number) => {
		if (!isHoverIcon) {
			onClick(folderId, id);
		}
	};

	const handleClickDuplicateDesign = async () => {
		await getExperimentNamesByFolderId(folderId);
	};

	useEffect(() => {
		if (data) {
			const trimmedExperimentName = name.replace(/ - \d+$/, '');
			const names = data
				.map((exp) => exp.name)
				.filter((n) => n.includes(trimmedExperimentName));
			let experimentVersion = names.length + 1;
			let duplicateExperimentName = `${trimmedExperimentName} - ${experimentVersion}`;

			while (names.includes(duplicateExperimentName)) {
				experimentVersion++;
				duplicateExperimentName = `${trimmedExperimentName} - ${experimentVersion}`;
			}

			onDuplicateDesign(id, folderId, duplicateExperimentName);
		}
		// eslint-disable-next-line
	}, [data, name]);

	const handleClickFavourite = () => {
		onFavouriteDesign(id);
	};
	const handleClickRename = () => {
		onRenameDesign(id, folderId, name);
	};
	const handleClickDelete = () => {
		onDeleteDesign(id, folderId, name);
	};
	const handleClickMoveDesign = () => {
		onMoveDesign(id);
	};

	return (
		<SideBarButton
			className={containerClass}
			onClick={handleClick}
			id={id}
			ignoreBorder
			ignoreHover={isHoverIcon}
		>
			<div className="flex grow justify-between min-h-[1.5rem]">
				<div className="flex items-center w-full mr-3">
					<div>
						<IconImage
							className={sixDotsIconColor}
							icon={sixDotsIcon}
							iconSize={18}
						/>
					</div>
					<div className="flex rounded group-[.open]/collapsible:bg-gray-1000">
						<IconImage className={iconColor} icon={childIcon} iconSize={25} />
					</div>
					<div
						className="flex w-full grow"
						data-tooltip-id={`design-tooltip-${id}`}
						data-tooltip-content={name}
					>
						<Text
							className="w-full ml-2 text-xs text-left break-all no-word-break"
							color={textColor}
						>
							{/* @ts-ignore */}
							<LinesEllipsis
								className={`w-full`}
								text={version ? `${name} v${version}` : name}
								maxLine={2}
								ellipsis='...'
								trimRight
								basedOn='words'
							/>
						</Text>
					</div>
				</div>
				<div className="flex items-center mr-1">
					{rightIcon &&
						(favourite || status !== 'default' || type === 'result') && (
							<IconImage
								className={`${rightIconClass} min-w-[1rem] mr-1`}
								icon={rightIcon}
								iconSize={type === 'result' ? 18 : 16}
							/>
						)}
					<CollapsibleMenu
						className="ml-1"
						trigger={
							<div
								className={`
							flex p-1 rounded group-[.open]/collapsible:bg-gray-1000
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
								isChild
								onClickDuplicateExperimentDesign={handleClickDuplicateDesign}
								onClickFavourite={handleClickFavourite}
								onClickRename={handleClickRename}
								onClickDelete={handleClickDelete}
								onClickMoveDesign={handleClickMoveDesign}
							/>
						</span>
					</CollapsibleMenu>
				</div>
			</div>
			<Tooltip className="z-10" id={`design-tooltip-${id}`} place={'bottom'} />
		</SideBarButton>
	);
};

export default ExperimentSideMenuDesign;
