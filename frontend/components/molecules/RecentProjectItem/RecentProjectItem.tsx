import { CubeIcon } from '@heroicons/react/24/outline';
import {
    ArrowRightIcon,
    EllipsisHorizontalIcon,
} from '@heroicons/react/24/solid';
import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import IconImage from 'components/molecules/IconImage';
import Modal from 'components/molecules/Modal';
import Spinner from 'components/molecules/Spinner';
import DeleteDialog from 'components/organisms/DeleteDialog';
import DuplicateDialog from 'components/organisms/DuplicateDialog/DuplicateDialog';
import MakeDemoDialog from 'components/organisms/MakeDemoDialog';
import ProjectLibraryDropdownMenu from 'components/organisms/ProjectLibraryDropdownMenu';
import ProjectNameDialog from 'components/organisms/ProjectNameDialog';
import Router from 'next/router';
import React, { useState } from 'react';
import { useDuplicateProjectMutation } from 'redux/api/projectAPI';
import { useAppSelector } from 'redux/hooks';
import { IProject } from 'types/Project';
import CollapsibleMenu from '../CollapsibleMenu';

export interface IRecentProjectItem {
	project: IProject;
	onRefetch: () => void;
	className?: string;
}

const RecentProjectItem: React.FC<IRecentProjectItem> = ({
	project,
	onRefetch,
	className,
}) => {
	const [showProjectNameDialog, setShowProjectNameDialog] = useState(false);
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
	const [showMakeDemoDialog, setShowMakeDemoDialog] = useState(false);
	const [isHoverIcon, setIsHoverIcon] = useState(false);

	const [duplicateProject, { isLoading }] = useDuplicateProjectMutation();

	const user = useAppSelector((state) => state.user);

	const isAdmin = (role: String | undefined): boolean => {
		if (role == 'Admin') {
			return true;
		}
		return false;
	};

	const lastOpened = useAppSelector((state) => state.project.lastOpened);

	const threeDotsIconColor =
		'text-gray-500 stroke-gray-500 fill-gray-500 group-hover/sidemenu:stroke-white group-hover/sidemenu:text-white group-hover/sidemenu:fill-white';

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
		if (project.folders.length && project.folders[0].experiments.length) {
			const selectedExperimentId = lastOpened?.find(
				(item) => item.projectId === project.id
			)?.experimentId;

			let folderId = -1;
			if (selectedExperimentId) {
				project.folders.forEach((folder) => {
					const matchExperiment = folder.experiments.find(
						(experiment) => experiment.id === selectedExperimentId
					);
					if (matchExperiment) {
						folderId = folder.id;
					}
				});
			}

			Router.push(
				`/project/${project.id}/folder/${
					folderId > -1 ? folderId : project.folders[0].id
				}/experiment/${
					folderId > -1
						? selectedExperimentId
						: project.folders[0].experiments[0].id
				}/script`
			);
		} else {
			Router.push(`/project/${project.id}/options`);
		}
	};

	const calculateDesigns = () => {
		let totalDesigns = 0;
		if (project.folders.length) {
			project.folders.forEach((folder) => {
				totalDesigns += folder.experiments.length;
			});
		}
		return totalDesigns;
	};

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
	};

	const handleClickCopyProject = () => {
		setShowDuplicateDialog(true);
	};

	const handleCloseDuplicateDialog = () => {
		setShowDuplicateDialog(false);
	};

	const handleDuplicateSubmit = (name: string) => {
		duplicateProject({
			projectId: project.id,
			projectName: name,
		}).then(() => {
			window.location.reload();
		});
	};

	const handleMakeDemoDialog = () => {
		setShowMakeDemoDialog(true);
	};

	const handleCloseMakeDemoDialog = () => {
		setShowMakeDemoDialog(false);
		window.location.reload();
	};

	return (
		<>
		<div className='relative'>

			{
				isLoading && 
				<div className="flex items-center justify-center absolute inset-0 bg-white bg-opacity-50">
					<Spinner />
				</div>
			}

			{isLoading==false &&
				<div
					className={`flex flex-col bg-white rounded drop-shadow p-2 m-1 min-w-max ${className} ` }
				>
					<div className="flex w-full p-2 rounded bg-gray-1000 justify-between ">
						<div className="flex items-center">
							<IconImage icon={CubeIcon} iconSize={15} />
							<Text className="ml-2" color="text-white">
								{project.name}
							</Text>
						</div>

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
									isRecentProjectItem
									onClickRename={handleClickRenameProject}
									onClickDelete={handleClickDeleteProject}
									onClickMarkAsDemo={
										isAdmin(user?.role?.name)?
										handleMakeDemoDialog : undefined
									}
									onClickDuplicate={handleClickCopyProject}
								/>
							</span>
						</CollapsibleMenu>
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
								title="Open Project"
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
						<DeleteDialog
							type={'project'}
							id={project.id}
							name={project.name}
							onCloseDialog={handleCloseDeleteDialog}
							onRefetch={onRefetch}
						/>
					</Modal>

					<Modal open={showDuplicateDialog} setOpen={setShowDuplicateDialog} backdrop>
						<DuplicateDialog
							title="Duplicate Project"
							placeholder="Project Name"
							onClose={handleCloseDuplicateDialog}
							onSubmit={handleDuplicateSubmit}
							defaultName={`${project.name} (copy)`}
						/>
					</Modal>

					<Modal open={showMakeDemoDialog} setOpen={setShowMakeDemoDialog} backdrop>
						<MakeDemoDialog
							type={'project'}
							id={project.id}
							name={project.name}
							onCloseDialog={handleCloseMakeDemoDialog}
							onRefetch={onRefetch}
						/>
					</Modal>
				</div>
			}
		</div>
		</>
	);
};

export default RecentProjectItem;
