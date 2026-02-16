import { ChevronDoubleUpIcon, MinusIcon } from '@heroicons/react/24/outline';
import { EllipsisHorizontalIcon } from '@heroicons/react/24/solid';
import classNames from 'classnames';
import Text from 'components/atoms/Text';
import IconButton from 'components/molecules/IconButton';
import IconImage from 'components/molecules/IconImage';
import syntaxSvg from 'public/syntax-white.svg';
import { Resizable } from 're-resizable';
import React, { useEffect, useRef, useState } from 'react';
import { useGetExperimentQuery } from 'redux/api/experimentAPI';
import { useGetLogsQuery } from 'redux/api/logAPI';
import { useAppDispatch, useAppSelector, useSocket } from 'redux/hooks';
import { updatePollingLog } from 'redux/slices/projectSlice';
import { ILog } from 'types/Log';

export interface IExperimentLog {
	experimentId: number;
}

const ExperimentLog: React.FC<IExperimentLog> = ({ experimentId }) => {
	const dispatch = useAppDispatch();
	const user = useAppSelector((state) => state.user);
	const isAdmin = user.role?.name === 'Admin';
	const logRef = useRef<Resizable>(null);
	const logsEndRef = useRef<HTMLDivElement>(null);
	const [isMinimize, setIsMinimize] = useState(false);
	const [showLifecycleLogs, setShowLifecycleLogs] = useState(false);

	const [lastLogCount,setlastLogCount] = useState(0);

	const {
		data: prefetchLogs,
		isSuccess: isSuccessGetLogs,
		isLoading: isLoadingGetLogs,
		refetch: refetchGetLogs,
	} = useGetLogsQuery(experimentId);
	const {
		data: prefetchExperiment,
		isSuccess: isSuccessGetExperiment,
		refetch: refetchExperiment,
	} = useGetExperimentQuery(experimentId);
	const [logs, setLogs] = useState<ILog[]>([]);
	const [evaluationInfo, setEvaluationInfo] = useState<{
		evaluation: number;
		invalidDesign: number;
	}>({
		evaluation: 0,
		invalidDesign: 0,
	});

	const socket = useSocket();

	const scrollToBottom = () => {
		logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
	};

	const experiment = useAppSelector((state) => state.experiment);
	const forceUpdate = useAppSelector(
		(state) => state.project.forceUpdatePollingLog
	);

	useEffect(() => {
		setEvaluationInfo({
			invalidDesign: experiment.invalidDesigns || 0,
			evaluation: experiment.evaluation || 0,
		});
	}, [experiment]);

	useEffect(() => {
		if(evaluationInfo.evaluation>lastLogCount){
			setlastLogCount(evaluationInfo.evaluation);
		}
	}, [evaluationInfo]);

	useEffect(() => {
		setlastLogCount(0);
	}, [experimentId]);

	useEffect(() => {
		if (isSuccessGetLogs && prefetchLogs) {
			const localTimeStampLogs = prefetchLogs.map((log) => ({
				...log,
				data: log.data.replace(utcTime, utcConverter),
			}));
			setLogs([...localTimeStampLogs]);
			scrollToBottom();
		}
		// eslint-disable-next-line
	}, [prefetchLogs, isSuccessGetLogs]);

	useEffect(() => {
		if (isSuccessGetExperiment && prefetchExperiment) {
			if(prefetchExperiment.id == experimentId){
				setEvaluationInfo({
					invalidDesign: prefetchExperiment.invalidDesigns || 0,
					evaluation: prefetchExperiment.evaluation || 0,
				});
			}
		}
	}, [prefetchExperiment, isSuccessGetExperiment]);

	const [polling, setPolling] = useState<NodeJS.Timeout | null>(null);
	useEffect(() => {
		if (socket) {
			socket.off('created-log').on('created-log', (createdLog: ILog) => {
				if (createdLog.data.includes('<html>')) {
					return;
				}

				const newLogs = [...logs];
				const updatedData = createdLog.data.replace(utcTime, utcConverter);
				createdLog = { ...createdLog, data: updatedData };
				newLogs.push(createdLog);

				setLogs([...newLogs]);
				scrollToBottom();
			});
			socket.off('updated-log').on('updated-log', (updatedLog: ILog) => {
				const newLogs = [...logs];
				const index = newLogs.findIndex((log) => log.id === updatedLog.id);

				if (index > -1) {
					const updatedData = updatedLog.data.replace(utcTime, utcConverter);
					updatedLog = { ...updatedLog, data: updatedData };
					newLogs[index] = updatedLog;

					setLogs([...newLogs]);
				}
			});

			socket.off('update-evaluation').on('update-evaluation', (data) => {
				setEvaluationInfo((prev) => {
					return {
						evaluation: data.evaluation || prev.evaluation,
						invalidDesign: data.invalidDesign || prev.invalidDesign,
					};
				});
			});

			if (polling) {
				clearInterval(polling);
				setPolling(null);
			}
		}

		if (!polling) {
			const newPolling = setInterval(() => {
				try {
					refetchGetLogs();
					refetchExperiment();
				} catch (ex) {
					// ignore error
				}
			}, 5000);
			setPolling(newPolling);
		}
		// eslint-disable-next-line
	}, [socket, experimentId, logs, evaluationInfo]);

	useEffect(() => {
		if (experimentId) {
			refetchGetLogs();
		}
	}, [experimentId, refetchGetLogs]);

	useEffect(() => {
		if (forceUpdate) {
			dispatch(updatePollingLog(false));
			refetchGetLogs();
			refetchExperiment();
		}
		// eslint-disable-next-line
	}, [forceUpdate]);

	const handleClickMinimizeMaximizeLog = () => {
		if (!isMinimize && logRef.current) {
			logRef.current.updateSize({ width: 'auto', height: 'auto' });
		}
		setIsMinimize(!isMinimize);
	};

	const toggleLifecycleLogs = () => {
		setShowLifecycleLogs(!showLifecycleLogs);
	};

	// matches time strings e.g. 2001/12/15 07:30:40
	// prettier-ignore
	const utcTime = new RegExp('[0-1][0-9]\/[0-9]{2}\/[0-9]{4} [0-9]{2}:[0-9]{2}:[0-9]{2}','g');

	const utcConverter = (dateTime: string) => {
		dateTime += ' UTC';
		let newDate = new Date(dateTime);
		return newDate.toString();
	};

	// Add a helper function to format timestamps properly
	const formatTime = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
	};

	// Filter logs based on the showLifecycleLogs toggle
	const filteredLogs = logs.filter(log => {
		// If admin has enabled lifecycle logs or log is not a lifecycle event, show it
		if (isAdmin && showLifecycleLogs) {
			return true; // Show all logs for admin when toggle is on
		} else {
			return log.type !== 'lifecycle'; // Hide lifecycle logs for non-admin or when toggle is off
		}
	});

	return (
		<Resizable
			ref={logRef}
			className={'flex flex-col bg-gray border-l border-black'}
			enable={{ top: !isMinimize }}
			maxHeight={'80vh'}
			minHeight={isMinimize ? 'auto' : 80}
			defaultSize={{ height: 300, width: 'auto' }}
		>
			{!isMinimize && (
				<div className="flex items-center justify-center bg-black">
					<EllipsisHorizontalIcon
						viewBox="4 9 16 6"
						className="text-gray-300"
						height={5}
					/>
				</div>
			)}
			<div className="flex items-center justify-between p-1 text-white bg-gray-900">
				<div className="flex items-center ml-1">
					<IconImage className="stroke-2 stroke-white" icon={syntaxSvg} />
					<Text color="ml-4 text-white text-xs">Log</Text>
				</div>
				<div className="flex items-center">
					{isAdmin && (
						<button 
							className={`mr-3 text-xs px-2 py-1 rounded ${
								showLifecycleLogs 
									? 'bg-blue-500 text-white' 
									: 'bg-gray-500 text-white'
							}`}
							onClick={toggleLifecycleLogs}
						>
							{showLifecycleLogs ? 'Hide Lifecycle' : 'Show Lifecycle'}
						</button>
					)}
					<IconButton
						className="px-0 text-gray-600 stroke-gray-600"
						icon={isMinimize ? ChevronDoubleUpIcon : MinusIcon}
						iconSize={12}
						onClick={handleClickMinimizeMaximizeLog}
					/>
				</div>
			</div>
			{!isMinimize && (
				<div className="relative flex grow">
					<div className="absolute flex flex-col w-full h-full pt-1 pr-1 overflow-y-auto">
						{isLoadingGetLogs && <Text>Loading...</Text>}
						{filteredLogs?.map((log) => (
							<div
								key={log.id}
								className={classNames('flex', {
									'text-black text-xs bg-gray-100': filteredLogs.indexOf(log) % 2 === 0,
									'text-black text-xs bg-gray-50': filteredLogs.indexOf(log) % 2 !== 0,
									'text-red-600 text-xs font-medium': log.type === 'error',
								})}
							>
								<div className="w-36 border-r border-gray-200 px-3 whitespace-nowrap">
									{formatTime(log.createdAt)}
								</div>
								<div className="px-3 flex-1">
									{log.data}
								</div>
							</div>
						))}
						<div ref={logsEndRef} />
					</div>
				</div>
			)}
			<div className="flex flex-row w-full p-1 text-xs font-normal tracking-normal text-white bg-gray-900 font-inter ">
				<span className="w-48 mr-4 border-r border-gray-600">
					Current Evaluation: {lastLogCount}
				</span>
				<span>Invalid Designs: {evaluationInfo.invalidDesign}</span>
			</div>
		</Resizable>
	);
};

export default ExperimentLog;
