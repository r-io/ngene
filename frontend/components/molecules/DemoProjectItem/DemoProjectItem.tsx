import { CubeIcon, EllipsisHorizontalIcon } from '@heroicons/react/24/outline';
import { ArrowRightIcon } from '@heroicons/react/24/solid';
import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import IconImage from 'components/molecules/IconImage';
import DeleteDemoDialog from 'components/organisms/DeleteDemoDialog';
import ProjectLibraryDropdownMenu from 'components/organisms/ProjectLibraryDropdownMenu';
import ProjectNameDialog from 'components/organisms/ProjectNameDialog';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import { useAppSelector } from 'redux/hooks';
import { IProject } from 'types/Project';
import CollapsibleMenu from '../CollapsibleMenu';
import Modal from '../Modal';

export interface IDemoProjectItem {
	project: IProject;
	className?: string;
}

const DemoProjectItem: React.FC<IDemoProjectItem> = ({
	project,
	className,
}) => {
	const router = useRouter();

	const user = useAppSelector((state) => state.user);

	const isAdmin = (role: String | undefined): boolean => {
		if (role == 'Admin') {
			return true;
		}
		return false;
	};
	const [showProjectNameDialog, setShowProjectNameDialog] = useState(false);
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [isHoverIcon, setIsHoverIcon] = useState(false);

	const handleClickRenameProject = () => {
		setShowProjectNameDialog(true);
	};

	const handleCloseProjectNameDialog = () => {
		setShowProjectNameDialog(false);
	};


	const handleClickDeleteProject = () => {
		setShowDeleteDialog(true);
	};

	const handleCloseDeleteDialog = () => {
		setShowDeleteDialog(false);
		window.location.reload();
	};

	const onRefetch = () => {
		window.location.reload();
	};

	const formatDate = (date: Date) => {
		let hours = date.getHours() % 12;
		if (hours === 0) {
			hours = 12;
		}

		let minutes =date.getMinutes();
		let formattedMinutes = minutes.toString();
		if(minutes<10){
			formattedMinutes = '0'+minutes.toString();
		}
		return `${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()} 
		@${hours}:${formattedMinutes}${date.getHours() < 11 ? 'am' : 'pm'}`;
	};

	const handleClick = () => {
		router.push(`/project/duplicate?demoProjectId=${project.id}`);
	};

	const threeDotsIconColor =
	'text-gray-500 stroke-gray-500 fill-gray-500 group-hover/sidemenu:stroke-white group-hover/sidemenu:text-white group-hover/sidemenu:fill-white';


	const calculateDesigns = () => {
		let totalDesigns = 0;
		if (project.folders.length) {
			project.folders.forEach((demoFolder) => {
				totalDesigns += demoFolder.experiments.length;
			});
		}
		return totalDesigns;
	};

	return (
		<div
			className={`flex flex-col bg-white rounded drop-shadow p-2 m-1 ${className}`}
		>
			<div className="flex w-full p-2 rounded bg-gray-1000 justify-between">
				<div className='flex w-full'>
				<IconImage icon={CubeIcon} iconSize={15} />
				<Text className="ml-2" color="text-white">
					{project.name}
				</Text>
				</div>
				{isAdmin(user?.role?.name) &&
				<CollapsibleMenu
					className="ml-6"
					trigger={
						<div
							className={`
											flex p-1 rounded group-[.open]/collapsible:bg-gray-1000 mr-1
											${isHoverIcon ? 'bg-primary' : ''}
										`}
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
						<ProjectLibraryDropdownMenu
							onClickRename={handleClickRenameProject}
							onClickDelete={handleClickDeleteProject}
						/>
					</span>
				</CollapsibleMenu>
				}
			</div>
			<div className="mt-2">
				<div className="flex space-x-1">
					<Text className="text-sm" color="text-secondary">
						Designs:
					</Text>
					<Text className="text-sm" type="bold" color="text-secondary">
						{calculateDesigns()}
					</Text>
				</div>
				<div className="flex space-x-1">
					<Text className="text-sm" color="text-secondary">
						Last Updated:
					</Text>
					<Text className="text-sm" type="bold" color="text-secondary">
						{formatDate(new Date(project.updatedAt))}
					</Text>
				</div>
				<div className="inline-block mt-2">
					<ButtonWithIcon
						type="tertiary"
						icon={ArrowRightIcon}
						title="Create Copy of Project"
						onClick={handleClick}
					/>
				</div>
			</div>
			<Modal
				open={showProjectNameDialog}
				setOpen={setShowProjectNameDialog}
				backdrop
			>
				<ProjectNameDialog
					projectId={project.id}
					onCloseDialog={handleCloseProjectNameDialog}
					onRefetch={onRefetch}
					projectName={project.name}
				/>
			</Modal>
			<Modal open={showDeleteDialog} setOpen={setShowDeleteDialog} backdrop>
				<DeleteDemoDialog
					type={'project'}
					id={project.id}
					name={project.name}
					onCloseDialog={handleCloseDeleteDialog}
					onRefetch={onRefetch}
					isDemoProject={true}
				/>
			</Modal>
		</div>
	);
};

export default DemoProjectItem;
