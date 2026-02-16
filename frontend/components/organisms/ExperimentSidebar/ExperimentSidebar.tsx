import {
	CheckIcon,
	EllipsisHorizontalIcon,
	PlusIcon,
	XMarkIcon,
} from '@heroicons/react/24/outline';
import Heading from 'components/atoms/Heading';
import Select from 'components/atoms/Select';
import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import CollapsibleMenu from 'components/molecules/CollapsibleMenu';
import ExperimentSideMenuDesign from 'components/molecules/ExperimentSideMenuDesign';
import ExperimentSideMenuFolder from 'components/molecules/ExperimentSideMenuFolder';
import IconImage from 'components/molecules/IconImage';
import Modal from 'components/molecules/Modal';
import DeleteDialog from 'components/organisms/DeleteDialog';
import ExperimentFolderNameDialog from 'components/organisms/ExperimentFolderNameDialog';
import ExperimentNameDialog from 'components/organisms/ExperimentNameDialog';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import {
	useDuplicateExperimentMutation,
	useMoveExperimentToOtherFolderMutation,
	useToggleFavouriteMutation,
} from 'redux/api/experimentAPI';
import { useGetProjectQuery } from 'redux/api/projectAPI';
import { useAppSelector } from 'redux/hooks';
import {
	loadFromLocalStorage,
	toggleOpenFolderId,
} from 'redux/slices/folderSlice';
import {
	loadLastOpenedFromLocalStorage,
	updateExperiments,
	updateFavourite,
	updateLastOpened,
} from 'redux/slices/projectSlice';
import { IExperiment } from 'types/Experiment';
import { IExperimentFolder } from 'types/ExperimentFolder';

import ProjectLibraryDropdownMenu from '../ProjectLibraryDropdownMenu';
import ProjectNameDialog from '../ProjectNameDialog';

export interface IExperimentSidebar {
	activeFolderId?: number;
	activeExperimentId?: number;
}

const ExperimentSidebar: React.FC<IExperimentSidebar> = ({
	activeFolderId = 0,
	activeExperimentId = 0,
}) => {
	const user = useAppSelector((state) => state.user);
	const dispatch = useDispatch();
	const router = useRouter();
	const folderId = Number(router.query.folderId);
	const [idToAction, setIdToAction] = useState<number | undefined>();
	const [folderToAction, setFolderToAction] = useState<number | undefined>();
	const [nameToAction, setNameToAction] = useState<string | undefined>();
	const [deleteType, setDeleteType] = useState<'folder' | 'design' | 'project'>(
		'folder'
	);
	const [modalActionType, setModalActionType] = useState<
		'duplicate' | 'rename'
	>('duplicate');
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [showMoveExperimentDesignDialog, setShowMoveExperimentDesignDialog] =
		useState(false);
	const projectId = Number(router.query.projectId);
	const {
		data: project,
		refetch: projectRefetch,
		isSuccess,
		isFetching
	} = useGetProjectQuery(projectId);
	const [showProjectNameDialog, setShowProjectNameDialog] = useState(false);
	const [showExperimentFolderNameDialog, setShowExperimentFolderNameDialog] =
		useState(false);
	const [showExperimentNameDialog, setShowExperimentNameDialog] =
		useState(false);
	const notification = useAppSelector((state) => state.notification);
	const openFolderIds = useAppSelector((state) => state.folder.openFolderIds);
	const [isHoverIcon, setIsHoverIcon] = useState(false);
	const [toggleFavourite, { isSuccess: toggleFavouriteIsSuccess }] =
		useToggleFavouriteMutation();
	const [
		moveExperiment,
		{ isSuccess: moveExperimentIsSuccess, isError: moveExperimentIsError },
	] = useMoveExperimentToOtherFolderMutation();
	const [
		duplicateExperiment,
		{
			data: duplicateData,
			isSuccess: isSuccessDuplicate,
			error: duplicateError,
		},
	] = useDuplicateExperimentMutation();
	const [folderOptions, setFolderOptions] = useState<
		{ id: string; label: string }[]
	>([]);
	const [selectedFolder, setSelectedFolder] = useState('');
	const [selectedFolderId, setSelectedFolderId] = useState<number | null>();

	const threeDotsIconColor =
		'text-gray-500 stroke-gray-500 fill-gray-500 group-hover/sidemenu:stroke-white group-hover/sidemenu:text-white group-hover/sidemenu:fill-white';

	useEffect(() => {
		projectRefetch();
		if (project && !project?.folders.find((folder) => folder.id === folderId)) {
			const folderIdToRedirect = project.folders[0]?.id || 0;
			const experimentIdToRedirect = project.folders[0]?.experiments[0]?.id;
			if (experimentIdToRedirect) {
				router.push(
					`/project/${projectId}/folder/${folderIdToRedirect}/experiment/${experimentIdToRedirect}/script`
				);
			} else if (folderIdToRedirect) {
				router.push(`/project/${projectId}/folder/${folderId}/options`);
			} else {
				router.push(`/project/${projectId}/options`);
			}
		}
	}, [notification, projectRefetch, project, folderId, router, projectId]);

	const handleRefetch = () => {
		if(!isFetching){
			projectRefetch();
		}
	};

	useEffect(() => {
		if (toggleFavouriteIsSuccess) {
			projectRefetch();
		}
	}, [projectRefetch, toggleFavouriteIsSuccess]);

	useEffect(() => {
		if (project && isSuccess && project?.folders) {
			const experiments: IExperiment[] = [];
			project.folders.forEach((folder) => {
				if (folder.experiments.length) {
					folder.experiments.forEach((experiment) =>
						experiments.push(experiment)
					);
				}
			});
			prepareFolderOptions(project.folders);
			dispatch(updateExperiments(experiments));
			projectRefetch();
		} else if (isSuccess && project === null) {
			router.push('/dashboard');
		}
		// eslint-disable-next-line
	}, [project, isSuccess, dispatch, projectRefetch]);

	const prepareFolderOptions = (folders: IExperimentFolder[]) => {
		const foldersArr: { id: string; label: string }[] = [];
		folders.map((folder) => {
			foldersArr.push({
				id: String(folder.id),
				label: folder.name,
			});
		});
		setFolderOptions(foldersArr);
	};

	const handleClickFolder = (folderId: number) => {
		dispatch(toggleOpenFolderId({ folderId }));
	};

	const handleClickNewExperimentFolder = () => {
		setShowExperimentFolderNameDialog(true);
	};

	const handleClickExperimentDesign = (
		folderId: number,
		experimentId: number
	) => {
		const lastIndexSlash = router.pathname.lastIndexOf('/');
		const lastPath = router.pathname
			.substring(lastIndexSlash + 1)
			.toLowerCase();
		const newPath = ['script', 'search', 'result'].includes(lastPath)
			? lastPath
			: 'script';

		router.push(
			`/project/${projectId}/folder/${folderId}/experiment/${experimentId}/${newPath}`
		);
	};

	const handleNavigationOnDeleteExperimentDesign = (
		folderId: number,
		experimentBeingDeletedId: number
	) => {

		if(activeExperimentId!==experimentBeingDeletedId) return;

		const lastIndexSlash = router.pathname.lastIndexOf('/');
		const lastPath = router.pathname
			.substring(lastIndexSlash + 1)
			.toLowerCase();
		const newPath = ['script', 'search', 'result'].includes(lastPath)
			? lastPath
			: 'script';

		const currFolder:IExperimentFolder|undefined = project?.folders.find((folder) => folder.id === folderId);

		const newExperiment:IExperiment|undefined = currFolder?.experiments.find((experiment)=>experiment.id !== activeExperimentId);

		if(newExperiment===undefined){
			router.push(
				`/project/${projectId}/folder/${folderId}/options`
			);
		}else{
		router.push(
			`/project/${projectId}/folder/${folderId}/experiment/${newExperiment?.id}/${newPath}`
		);
	}
	};

	const handleClickNewExperimentDesign = (folderId: number) => {
		router.push(`/project/${projectId}/folder/${folderId}/options`);
	};

	const handleRenameFolder = (id: number, folderName: string) => {
		setFolderToAction(id);
		setNameToAction(folderName);
		setShowExperimentFolderNameDialog(true);
	};

	const handleDeleteFolder = (id: number, folderName: string) => {
		setIdToAction(id);
		setNameToAction(folderName);
		setDeleteType('folder');
		setShowDeleteDialog(true);
	};

	const resetIdsToAction = () => {
		setIdToAction(undefined);
		setFolderToAction(undefined);
		setNameToAction(undefined);
	};

	const handleCloseExperimentNameDialog = () => {
		setShowExperimentNameDialog(false);
		resetIdsToAction();
	};

	const handleCloseExperimentFolderNameDialog = () => {
		setShowExperimentFolderNameDialog(false);
		resetIdsToAction();
	};

	const handleCloseDeleteDialog = () => {
		setShowDeleteDialog(false);
		resetIdsToAction();
	};

	const handleCloseProjectNameDialog = () => {
		setShowProjectNameDialog(false);
		resetIdsToAction();
	};

	const handleDuplicateExperimentDesign = (
		id: number,
		folderId: number,
		name: string
	) => {
		setModalActionType('duplicate');
		setIdToAction(id);
		setFolderToAction(folderId);
		setNameToAction(name);
		duplicateExperiment({
			experimentId: id,
			folderId,
			name,
		});
	};

	useEffect(() => {
		if (isSuccessDuplicate && duplicateData) {
			handleRefetch();
		}
		// eslint-disable-next-line
	}, [isSuccessDuplicate, duplicateData]);

	useEffect(() => {
		if (duplicateError) {
			toast.error('There has been an error trying to duplicate the script.');
		}
	}, [duplicateError]);

	const handleRenameExperimentDesign = (
		id: number,
		folderId: number,
		name: string
	) => {
		setModalActionType('rename');
		setShowExperimentNameDialog(true);
		setIdToAction(id);
		setFolderToAction(folderId);
		setNameToAction(name);
	};

	const handleDeleteExperimentDesign = (
		id: number,
		folderId: number,
		name: string
	) => {
		setIdToAction(id);
		setFolderToAction(folderId);
		setNameToAction(name);
		setDeleteType('design');
		setShowDeleteDialog(true);
	};

	const handleFavouriteDesign = (id: number) => {
		toggleFavourite(id);

		dispatch(
			updateFavourite({
				experimentId: id,
			})
		);
	};

	const handleClickRenameProject = () => {
		setNameToAction(project?.name);
		setShowProjectNameDialog(true);
	};

	const handleClickDeleteProject = () => {
		setIdToAction(project?.id);
		setNameToAction(project?.name);
		setDeleteType('project');
		setShowDeleteDialog(true);
	};

	const handleMoveExperimentDesign = (id: number) => {
		setIdToAction(id);
		setShowMoveExperimentDesignDialog(true);
	};

	const handleFolderChange = (folder: string) => {
		setSelectedFolder(folder);
		if (folder) {
			const id = project?.folders.find(
				(projectFolder) => projectFolder.name === folder
			)?.id;
			if (id) {
				setSelectedFolderId(id);
			}
		}
	};

	const moveExperimentDesign = () => {
		if (idToAction && selectedFolderId) {
			moveExperiment({
				experimentId: idToAction,
				folderId: selectedFolderId,
			});
		}
	};

	useEffect(() => {
		if (moveExperimentIsSuccess && selectedFolderId) {
			router.push(
				`/project/${projectId}/folder/${selectedFolderId}/experiment/${idToAction}/script`
			);
			dispatch(
				toggleOpenFolderId({ folderId: selectedFolderId, forceOpen: true })
			);
			setShowMoveExperimentDesignDialog(false);
			setSelectedFolderId(null);
			setSelectedFolder('');
		}
		// eslint-disable-next-line
	}, [moveExperimentIsSuccess]);

	useEffect(() => {
		if (folderId) {
			dispatch(loadFromLocalStorage());
			dispatch(toggleOpenFolderId({ folderId, forceOpen: true }));
		}
		// eslint-disable-next-line
	}, [folderId]);

	useEffect(() => {
		if (activeExperimentId) {
			dispatch(loadLastOpenedFromLocalStorage());
			dispatch(
				updateLastOpened({
					projectId,
					experimentId: activeExperimentId,
				})
			);
		}
		// eslint-disable-next-line
	}, [activeExperimentId]);

	return (
		<>
			<div className="flex flex-col justify-between max-h-calc[(100vh-48px)] w-64 bg-gray-900">
				<div className="flex flex-col h-full">
					<div className="flex justify-between px-3 py-3 border-b border-gray-800">
						<Text
							className="items-center text-sm"
							type="bold"
							color="text-gray-300"
						>
							{project?.name}
						</Text>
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
									onClickClose={() => null}
								/>
							</span>
						</CollapsibleMenu>
					</div>
					<div className="h-[calc(100vh-99px)] overflow-y-scroll hidden-scrollbar w-[30rem]">
						<div className="w-64">
							{project?.folders.map((folder) => (
								<div
									key={folder.id}
									className={folder.id === activeFolderId ? 'bg-gray-1000' : ''}
								>
									<ExperimentSideMenuFolder
										id={folder.id}
										name={folder.name}
										isActive={folder.id === activeFolderId}
										showChildren={openFolderIds.includes(folder.id)}
										onClick={handleClickFolder}
										onRenameFolder={handleRenameFolder}
										onDeleteFolder={handleDeleteFolder}
									/>
									{openFolderIds.includes(folder.id) &&
										folder.experiments.map((experiment) => (
											<ExperimentSideMenuDesign
												key={experiment.id}
												id={experiment.id}
												folderId={folder.id}
												name={experiment.name}
												isFolderActive={folder.id === activeFolderId}
												isActive={experiment.id === activeExperimentId}
												favourite={experiment.favourite}
												onClick={handleClickExperimentDesign}
												status={experiment.status}
												type={experiment.type || 'script'}
												onDuplicateDesign={handleDuplicateExperimentDesign}
												onFavouriteDesign={handleFavouriteDesign}
												onRenameDesign={handleRenameExperimentDesign}
												onDeleteDesign={handleDeleteExperimentDesign}
												onMoveDesign={handleMoveExperimentDesign}
											/>
										))}

									{openFolderIds.includes(folder.id) && (
										<div className="pb-4 border-b border-gray-800">
											<ButtonWithIcon
												className="mt-3 ml-16"
												icon={PlusIcon}
												onClick={() =>
													handleClickNewExperimentDesign(folder.id)
												}
												title="New Design"
												type="primary-sidebar"
											/>
										</div>
									)}
								</div>
							))}

							<ButtonWithIcon
								className="mx-auto mt-3 ml-8"
								icon={PlusIcon}
								onClick={handleClickNewExperimentFolder}
								title="New Experiment Folder"
								type="primary-sidebar"
							/>
						</div>
					</div>
				</div>
			</div>
			{showProjectNameDialog && (
				<Modal
					open={showProjectNameDialog}
					setOpen={setShowProjectNameDialog}
					backdrop
				>
					<ProjectNameDialog
						projectId={projectId}
						onCloseDialog={handleCloseProjectNameDialog}
						onRefetch={handleRefetch}
						projectName={nameToAction}
					/>
				</Modal>
			)}
			{showExperimentFolderNameDialog && (
				<Modal
					open={showExperimentFolderNameDialog}
					setOpen={setShowExperimentFolderNameDialog}
					backdrop
				>
					<ExperimentFolderNameDialog
						projectId={projectId}
						onCloseDialog={handleCloseExperimentFolderNameDialog}
						onRefetch={handleRefetch}
						folderId={folderToAction}
						folderName={nameToAction}
					/>
				</Modal>
			)}
			{showExperimentNameDialog && (
				<Modal
					open={showExperimentNameDialog}
					setOpen={setShowExperimentNameDialog}
					backdrop
				>
					<ExperimentNameDialog
						onCloseDialog={handleCloseExperimentNameDialog}
						onSuccess={handleRefetch}
						folderId={folderToAction}
						name={nameToAction}
						experimentId={idToAction}
						type={modalActionType}
					/>
				</Modal>
			)}
			{showDeleteDialog &&
			<Modal open={showDeleteDialog} setOpen={setShowDeleteDialog} backdrop>
				<DeleteDialog
					type={deleteType}
					id={idToAction}
					name={nameToAction}
					onCloseDialog={()=>
						{
							handleCloseDeleteDialog(); 
							handleNavigationOnDeleteExperimentDesign(folderId,idToAction!);
						}
					}
					onRefetch={handleRefetch}
				/>
			</Modal>
			}
			{showMoveExperimentDesignDialog &&
			<Modal
				open={showMoveExperimentDesignDialog}
				setOpen={setShowMoveExperimentDesignDialog}
				backdrop
			>
				<div className="overflow-auto h-auto px-8 pb-12 pt-4 max-w-[471px] w-full space-y-8 rounded-md !relative">
					<XMarkIcon
						className="absolute w-6 h-6 text-gray-300 cursor-pointer stroke-gray-200 top-4 right-4"
						onClick={() => {
							setSelectedFolderId(null);
							setSelectedFolder('');
							setShowMoveExperimentDesignDialog(false);
						}}
					/>

					<Heading
						type="h2"
						className="w-full text-center text-black !font-inter !font-light tracking-wider !text-xl "
						colour="tertiary"
					>
						MOVE DESIGN
					</Heading>
					<Select
						options={folderOptions}
						label="Please select folder"
						selected={selectedFolder}
						onChange={(folder) => handleFolderChange(folder)}
					/>
					{moveExperimentIsError && (
						<Text color="text-primary">
							There has been an error trying to move the design. Please try
							again.
						</Text>
					)}
					<div className="flex justify-center space-x-4">
						<ButtonWithIcon
							className="bg-red-400 w-28"
							title={'Cancel'}
							icon={XMarkIcon}
							onClick={() => {
								setSelectedFolderId(null);
								setSelectedFolder('');
								setShowMoveExperimentDesignDialog(false);
							}}
						/>
						<ButtonWithIcon
							className="bg-red-400 w-28"
							title={'Confirm'}
							icon={CheckIcon}
							onClick={moveExperimentDesign}
						/>
					</div>
				</div>
			</Modal> }
		</>
	);
};

export default ExperimentSidebar;
