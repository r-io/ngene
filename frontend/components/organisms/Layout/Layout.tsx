import 'react-toastify/dist/ReactToastify.css';

import {
	BellIcon,
	Cog8ToothIcon,
	QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline';
import { UserCircleIcon } from '@heroicons/react/24/solid';
import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import CollapsibleMenu from 'components/molecules/CollapsibleMenu';
import IconButton from 'components/molecules/IconButton';
import IconImage from 'components/molecules/IconImage';
import ExperimentMenus from 'components/organisms/ExperimentMenus';
import UserSettingsDropdownMenu from 'components/organisms/UserSettingsDropdownMenu';
import userImage from 'mock/user.png';
import Head from 'next/head';
import Router, { useRouter } from 'next/router';
import NgeneSvg from 'public/ngene.svg';
import React, { useEffect, useState } from 'react';
import { ToastContainer } from 'react-toastify';
import { baseAPI } from 'redux/api/baseAPI';
import { useProjectExperimentStatusMutation } from 'redux/api/projectAPI';
import { useAppDispatch, useAppSelector, useSocket } from 'redux/hooks';
import { setNotification } from 'redux/slices/notificationSlice';
import { updatePollingStatus } from 'redux/slices/projectSlice';
import { updateRoom } from 'redux/slices/socketSlice';
import { logoutUser } from 'redux/slices/userSlice';
import ProtectedPage from 'utils/ProtectedPage';

export interface ILayout {
	projectName?: string;
	menu?: {
		name: 'script' | 'search' | 'results';
		projectId: number;
		folderId: number;
		experimentId: number;
	};
	showUsername?: boolean;
	removeProtection?: boolean;
	children: React.ReactNode;
	backgroundColour?: string;
}

const Layout: React.FC<ILayout> = ({
	menu,
	showUsername,
	removeProtection = false,
	children,
	backgroundColour = 'bg-[#F9FAFB]',
}) => {
	const dispatch = useAppDispatch();
	const router = useRouter();
	const hasImage = false;
	const { asPath } = router;
	const user = useAppSelector((state) => state.user);
	const socket = useSocket();
	const lastRoom = useAppSelector((state) => state.socket.experimentRoom);
	const experiments = useAppSelector((state) => state.project.experiments);
	const forceUpdate = useAppSelector(
		(state) => state.project.forceUpdatePollingStatus
	);

	const [
		getProjectExperimentStatus,
		{ data: projectExperimentStatuses, isSuccess, isLoading },
	] = useProjectExperimentStatusMutation();

	const isLicenseInvalid = (
		license: { id: number; expiry_date: string } | undefined
	): boolean => {
		const today = new Date();
		let isInvalid = false;

		if (!license) {
			isInvalid = true;
			return isInvalid;
		}

		const licenseExpiryDate = new Date(license.expiry_date);
		if (today > licenseExpiryDate) {
			isInvalid = true;
		}

		return isInvalid;
	};

	const handleClickToast = (
		projectId: number,
		folderId: number,
		experimentId: number
	) => {
		router.push(
			`/project/${projectId}/folder/${folderId}/experiment/${experimentId}/script`
		);
	};

	const formatToastMessage = (
		message: string,
		projectId: number,
		folderId: number,
		experimentId: number
	) => {
		return (
			<div>
				<Text>{message}</Text>
				<Button
					className="mx-auto my-2"
					type="primary"
					onClick={() => handleClickToast(projectId, folderId, experimentId)}
				>
					Show Experiment
				</Button>
			</div>
		);
	};

	const [polling, setPolling] = useState<NodeJS.Timeout | null>(null);
	useEffect(() => {
		if (socket) {
			socket.on('connect', () => {
				if (user.id) {
					socket.emit('join', user);
				}
				if (menu?.experimentId) {
					const newRoom = `experiment-${menu?.experimentId}`;
					dispatch(updateRoom({ experimentRoom: menu?.experimentId }));
					socket.emit('join-room', newRoom);
				}
			});
			socket
				.off('experiment-status')
				.on(
					'experiment-status',
					(data: {
						message: string;
						experimentId: number;
						folderId: number;
						projectId: number;
						status: string;
						timestamp: number;
					}) => {
						// Check if there's a change in status
						const selectedExperiment = experiments.find(
							(experiment) => experiment.id === data.experimentId
						);
						if (
							!selectedExperiment ||
							selectedExperiment.status === data.status
						) {
							return;
						}

						// Commented for CHOIC-391
						// const toastMessage = formatToastMessage(
						// 	data.message,
						// 	data.projectId,
						// 	data.folderId,
						// 	data.experimentId
						// );
						// if (['success', 'success_new'].includes(data.status)) {
						// 	toast.success(toastMessage);
						// } else if (['error'].includes(data.status)) {
						// 	toast.error(toastMessage);
						// } else if (['stopped'].includes(data.status)) {
						// 	toast.info(toastMessage);
						// } else if (['warning'].includes(data.status)) {
						// 	toast.warning(toastMessage);
						// }
						dispatch(setNotification(data));
					}
				);
			if (polling) {
				clearInterval(polling);
				setPolling(null);
			}
		} else if (!polling) {
			const newPolling = setInterval(() => {
				try {
					const projectId = Number(Router.query.projectId);
					if (projectId) {
						getProjectExperimentStatus(projectId);
					}
				} catch (ex) {
					// ignore error
				}
			}, 5000);
			setPolling(newPolling);
		}
		// eslint-disable-next-line
	}, [dispatch, socket, user, experiments]);

	useEffect(() => {
		if (isSuccess && projectExperimentStatuses) {
			projectExperimentStatuses.forEach((experimentStatus) => {
				const selectedExperiment = experiments.find(
					(experiment) => experiment.id === experimentStatus.id
				);

				if (
					selectedExperiment &&
					selectedExperiment.status !== experimentStatus.status
				) {
					dispatch(
						setNotification({
							experimentId: selectedExperiment.id,
							message: '',
							status: experimentStatus.status,
							timestamp: new Date().getTime(),
						})
					);
				}
			});
		}
		// eslint-disable-next-line
	}, [projectExperimentStatuses, isSuccess]);

	useEffect(() => {
		if (socket?.connected && menu?.experimentId !== lastRoom) {
			if (lastRoom) {
				const oldRoom = `experiment-${lastRoom}`;
				socket.emit('leave-room', oldRoom);
			}

			if (menu?.experimentId) {
				const newRoom = `experiment-${menu?.experimentId}`;
				dispatch(updateRoom({ experimentRoom: menu?.experimentId }));
				socket.emit('join-room', newRoom);
			}
		}
	}, [dispatch, socket, socket?.connected, menu?.experimentId, lastRoom]);

	useEffect(() => {
		if (socket?.connected && user.id) {
			socket.emit('join', user);
		}
	}, [dispatch, socket, user]);

	useEffect(() => {
		if (forceUpdate) {
			dispatch(updatePollingStatus(false));
			const projectId = Number(Router.query.projectId);
			if (projectId) {
				getProjectExperimentStatus(projectId);
			}
		}
		// eslint-disable-next-line
	}, [forceUpdate]);

	const handleClickLogo = () => {
		router.push('/dashboard');
	};

	const handleClickAlert = () => {
		router.push('/coming-soon');
	};

	const handleClickAdmin = () => {
		router.push('/admin-panel?tab=licenses');
	};

	const handleClickHelp = () => {
		router.push('/support-centre?tab=faq');
	};

	const handleClickMyAccount = () => {
		router.push('/my-account?tab=account-details');
	};

	const handleSignOut = () => {
		dispatch(logoutUser());
		dispatch(baseAPI.util.resetApiState());
		router.push('/');
	};

	const content = (
		<>
			<Head>
				<title>ChoiceMetrics NGENE</title>
				<meta
					name="description"
					content="Ngene: the most comprehensive software for designing choice experiments. It is designed to be the single source of stated choice experimental designs. As such, it has an extensive range of features and outputs."
				/>
				<link rel="icon" href="/ngene.ico" />
			</Head>

			<div className="flex flex-col items-center justify-start h-screen grow font-inter">
				<header className="flex justify-between w-full bg-gray-1000">
					<div className="flex items-center my-2">
						<Button
							className="my-auto ml-8"
							type="tertiary"
							size="xxs"
							onClick={handleClickLogo}
						>
							<div className="flex bg-primary w-8 h-8 rounded-[8px] items-center justify-center">
								<NgeneSvg width={18} height={18} className="ml-1" />
							</div>
						</Button>
					</div>

					{/* {showUsername && (
						<Text className="my-auto text-2xl" color="text-white">
							{`Hello ${user.username}`}
						</Text>
					)} */}
					{menu && (
						<ExperimentMenus
							menu={menu.name}
							projectId={menu.projectId}
							folderId={menu.folderId}
							experimentId={menu.experimentId}
						/>
					)}

					{user.id && (
						<div className="flex my-2 mr-8">
							{user.role?.name == 'Admin' && (
								<IconButton
									onClick={handleClickAdmin}
									iconClass="text-white stroke-white"
									icon={Cog8ToothIcon}
								/>
							)}
							<IconButton
								onClick={handleClickAlert}
								iconClass="text-white stroke-white"
								icon={BellIcon}
							/>
							<IconButton
								onClick={handleClickHelp}
								iconClass="text-white stroke-white"
								icon={QuestionMarkCircleIcon}
							/>
							<CollapsibleMenu
								trigger={
									<IconImage
										icon={hasImage ? userImage : UserCircleIcon}
										className={'rounded-full text-white stroke-white mx-1'}
									/>
								}
							>
								<UserSettingsDropdownMenu
									name={`${user.firstName} ${user.lastName}`}
									email={user.email}
									onClickMyAccount={handleClickMyAccount}
									onClickSignOut={handleSignOut}
								/>
							</CollapsibleMenu>
						</div>
					)}
				</header>
				<main className={`w-full h-[calc(100vh-48px)] ${backgroundColour}`}>
					{children}
				</main>
				<ToastContainer />
			</div>
		</>
	);

	if (removeProtection) {
		return content;
	}

	return <ProtectedPage>{content}</ProtectedPage>;
};

export default Layout;
