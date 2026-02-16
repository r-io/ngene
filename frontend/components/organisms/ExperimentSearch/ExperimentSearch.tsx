import { ArrowPathIcon } from '@heroicons/react/24/outline';
import Text from 'components/atoms/Text';
import ButtonStopExperiment from 'components/molecules/ButtonStopExperiment';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import ExperimentChart from 'components/molecules/ExperimentChart';
import ExperimentResultsTable from 'components/molecules/ExperimentResultsTable';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useGetExperimentQuery } from 'redux/api/experimentAPI';
import { useAppSelector, useSocket } from 'redux/hooks';
import { updatePolling } from 'redux/slices/projectSlice';
import { IExperimentResult } from 'types/ExperimentResults';

export interface IExperimentSearch {
	experimentId: number;
	onClickResult: (experimentResultId: number) => void;
}

const ExperimentSearch: React.FC<IExperimentSearch> = ({
	experimentId,
	onClickResult,
}) => {
	const dispatch = useDispatch();
	const router = useRouter();
	const folderId = Number(router.query.folderId);
	const projectId = Number(router.query.projectId);
	const socket = useSocket();
	const {
		data: prefetchExperiment,
		isSuccess: isSuccessGetExperiment,
		isLoading: isLoadingGetExperiment,
		isFetching: isFetchingGetExperiment,
		refetch: refetchExperiment,
	} = useGetExperimentQuery(experimentId);
	const [experimentResults, setExperimentResults] = useState<
		IExperimentResult[]
	>([]);
	const [isViewDesignButtonDisabled, setIsViewDesignButtonDisabled] =
		useState(false);
	const [selectedDataIndex, setSelectedDataIndex] = useState(0);
	const [isStopButtonVisible, setIsStopButtonVisible] = useState(false);
	const experiments = useAppSelector((state) => state.project.experiments);

	useEffect(() => {
		if (isSuccessGetExperiment && prefetchExperiment) {
			setExperimentResults(prefetchExperiment.results || []);
			setSelectedDataIndex(prefetchExperiment.results.length - 1);
			if (prefetchExperiment.results.length === 0) {
				setIsViewDesignButtonDisabled(true);
			}
		}
	}, [prefetchExperiment, isSuccessGetExperiment]);

	useEffect(() => {
		setSelectedDataIndex(experimentResults.length - 1);
	}, [experimentResults.length, experimentId, setSelectedDataIndex]);

	const [polling, setPolling] = useState<NodeJS.Timeout | null>(null);
	useEffect(() => {
		if (socket) {
			socket
				.off('created-experiment-result')
				.on(
					'created-experiment-result',
					(createdExperimentResult: IExperimentResult) => {
						const newExperimentResults = [...experimentResults];
						newExperimentResults.push(createdExperimentResult);
						newExperimentResults.sort((a, b) => a.evaluation - b.evaluation);
						setExperimentResults([...newExperimentResults]);
						setIsViewDesignButtonDisabled(false);
					}
				);
			socket
				.off('updated-experiment-result')
				.on(
					'updated-experiment-result',
					(updatedExperimentResult: IExperimentResult) => {
						const newExperimentResults = [...experimentResults];
						const index = newExperimentResults.findIndex(
							(experimentResult) =>
								experimentResult.id === updatedExperimentResult.id
						);
						if (index > -1) {
							newExperimentResults[index] = updatedExperimentResult;
							setExperimentResults([...newExperimentResults]);
						}
					}
				);
			if (polling) {
				clearInterval(polling);
				setPolling(null);
			}
		} else if (!polling) {
			const newPolling = setInterval(() => {
				try {
					refetchExperiment();
				} catch (ex) {
					// ignore error
				}
			}, 5000);
			setPolling(newPolling);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [socket, experimentId, experimentResults]);

	useEffect(() => {
		if (experiments) {
			const currentExperiment = experiments.find(
				(experiment) => experiment.id === experimentId
			);
			if (
				['pending', 'stopping', 'queued', 'preparing', 'loading'].includes(
					String(currentExperiment?.status)
				)
			) {
				setIsStopButtonVisible(true);
			} else {
				setIsStopButtonVisible(false);
			}
		}
	}, [experimentId, experiments]);

	useEffect(() => {
		refetchExperiment();
		// eslint-disable-next-line
	}, []);

	const getLatestResult = () => {
		return experimentResults[experimentResults.length - 1];
	};

	const handleChangeIndex = (index: number) => {
		setSelectedDataIndex(index);
	};

	const handleClickIndex = (index: number) => {
		if (experimentResults) {
			onClickResult(experimentResults[index].id);
		}
	};

	const getModelAverageData = () => {
		if (
			!experimentResults ||
			!experimentResults.length ||
			selectedDataIndex >= experimentResults.length
		) {
			return null;
		}

		let index = selectedDataIndex;
		if (selectedDataIndex === -1) {
			setSelectedDataIndex(experimentResults.length - 1);
			index = experimentResults.length - 1;
		}

		const selectedData = experimentResults[index].data.PropertyResults.find(
			(pr) => pr.PropertyId === 'ModelAverage'
		)?.Data;

		if (!selectedData) {
			return [
				{
					Measure: experimentResults[index].data.OptimisedOn,
					Value: experimentResults[index].data.Error,
				},
			];
		}

		return selectedData;
	};

	const handleViewDesignClick = () => {
		router.push(
			`/project/${projectId}/folder/${folderId}/experiment/${experimentId}/result`
		);
	};

	const handleRefreshStopButton = () => {
		dispatch(updatePolling(false));
		if (isSuccessGetExperiment) refetchExperiment();
	};

	return (
		<div className="relative flex flex-col grow justify-between bg-[#F9FAFB]">
			<div className="absolute flex flex-col w-full h-full px-5 overflow-y-auto grow">
				<div className="flex flex-row justify-end px-5 py-4">
					{isStopButtonVisible && (
						<ButtonStopExperiment
							experimentId={experimentId}
							onRefresh={handleRefreshStopButton}
						/>
					)}
					<ButtonWithIcon
						className="mx-0 ml-1"
						icon={ArrowPathIcon}
						title="View Latest Design"
						type="secondary"
						onClick={handleViewDesignClick}
						isDisabled={isViewDesignButtonDisabled}
					/>
				</div>
				<div className="flex flex-col bg-white rounded drop-shadow">
					{isLoadingGetExperiment ? (
						<Text type="bold" className="flex m-5">
							Loading...
						</Text>
					) : experimentResults.length ? (
						<div className="text-sm px-7 py-7 font-inter">
							<ExperimentChart
								experimentResults={experimentResults}
								onChangeIndex={handleChangeIndex}
								onClickIndex={handleClickIndex}
							/>
						</div>
					) : (
						<Text type="bold" className="flex m-5">
							Graph is not available
						</Text>
					)}
				</div>
				<div className="flex my-5 space-x-2">
					<div className="flex flex-col self-start p-4 bg-white rounded-lg w-96 drop-shadow">
						<div className="flex pb-1 mb-2 border-b">
							<Text type="bold" className="text-gray-800">
								Current design evaluation:
							</Text>
							<Text className="ml-auto text-gray-800" type="bold">
								{getLatestResult()?.evaluation}
							</Text>
						</div>
						<div className="flex pb-1 border-b">
							<Text type="bold" className="text-gray-800">
								Current best performance:
							</Text>
							<Text className="ml-auto text-gray-800" type="bold">
								{getLatestResult()?.efficiency}
							</Text>
						</div>
					</div>
					<div className="flex flex-col p-4 bg-white rounded-lg drop-shadow">
						<Text type="bold" className="text-gray-800">
							Design performance is based on:
						</Text>
						{isLoadingGetExperiment ? (
							<Text type="bold" className="flex m-5">
								Loading...
							</Text>
						) : (
							experimentResults.length && (
								<ExperimentResultsTable data={getModelAverageData()} />
							)
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default ExperimentSearch;
