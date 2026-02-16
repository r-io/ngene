import { ArrowPathIcon } from '@heroicons/react/24/outline';
import { ChevronUpIcon } from '@heroicons/react/24/solid';
import Banner from 'components/molecules/Banner';
import ButtonStopExperiment from 'components/molecules/ButtonStopExperiment';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import ExperimentResultsMenu from 'components/molecules/ExperimentResultsMenu';
import IconButton from 'components/molecules/IconButton';
import Spinner from 'components/molecules/Spinner';
import ExperimentResultsInspectTab from 'components/organisms/ExperimentResultsInspectTab';
import ExperimentResultsMatrixTab from 'components/organisms/ExperimentResultsMatrixTab';
import React, { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useGetLatestExperimentResultQuery } from 'redux/api/experimentAPI';
import { useGetExperimentResultQuery } from 'redux/api/experimentResultAPI';
import { useAppSelector } from 'redux/hooks';
import { updatePolling } from 'redux/slices/projectSlice';

type Tab = 'Matrix' | 'Inspect';

interface IExperimentResults {
	experimentId: number;
	experimentResultId?: number;
	onReload: () => void;
}

const ExperimentResults: React.FC<IExperimentResults> = ({
	experimentId,
	experimentResultId,
	onReload,
}) => {
	const dispatch = useDispatch();
	const experiments = useAppSelector((state) => state.project.experiments);
	const [isStopButtonVisible, setIsStopButtonVisible] = useState(false);
	const [openTab, setOpenTab] = useState<Tab>('Matrix');
	const [name, setName] = useState<string>('My Design');
	const [script, setScript] = useState<string>('');
	const [isLatestDesign, setIsLatestDesign] = useState(true);
	const [isBannerHidden, setIsBannerHidden] = useState(false);
	const [currentExperimentResultId, setCurrentExperimentResultId] = useState<
		number | null
	>(null);

	useEffect(() => {
		if (experiments) {
			const currentExperiment = experiments.find(
				(experiment) => experiment.id === experimentId
			);
			setName(currentExperiment?.name || 'My Design');
			setScript(currentExperiment?.script || '');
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

	const api = experimentResultId
		? useGetExperimentResultQuery
		: useGetLatestExperimentResultQuery;

	const { data: experimentResult, isLoading: isLoadingExperimentResult } = api(
		experimentResultId || experimentId
	);

	const {
		data: latestResult,
		refetch: refetchLatestResult,
		isSuccess: isSuccessGetLatestResult,
		isFetching: isFetchingGetLatestResult,
	} = useGetLatestExperimentResultQuery(experimentId);

	const containerRef = useRef<HTMLDivElement>(null);
	const [containerScroll, setContainerScroll] = useState(0);
	const handleScrollUp = () => {
		containerRef.current?.scrollTo({
			top: 0,
			behavior: 'smooth',
		});
	};

	const onScroll = () => {
		setContainerScroll(containerRef.current?.scrollTop || 0);
	};

	useEffect(() => {
		if (containerRef && containerRef.current) {
			containerRef.current.addEventListener('scroll', onScroll);

			return () => {
				// eslint-disable-next-line
				containerRef.current?.removeEventListener('scroll', onScroll);
			};
		}
	}, [experimentResult, containerRef]);

	useEffect(() => {
		if (experimentResult && !currentExperimentResultId) {
			setCurrentExperimentResultId(experimentResult?.id);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [experimentResult]);

	useEffect(() => {
		if (
			currentExperimentResultId &&
			isSuccessGetLatestResult &&
			!isFetchingGetLatestResult
		) {
			const isLatestDesign = currentExperimentResultId === latestResult.id;
			setIsLatestDesign(isLatestDesign);
			setIsBannerHidden(false);

			if (isLatestDesign) {
				const currentExperiment = experiments.find(
					(experiment) => experiment.id === experimentId
				);

				if (
					['pending', 'queued', 'loading'].includes(
						String(currentExperiment?.status)
					)
				) {
					setTimeout(() => {
						if (isSuccessGetLatestResult) refetchLatestResult();
					}, 5000);
				}
			} else {
				setCurrentExperimentResultId(null);
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		currentExperimentResultId,
		latestResult,
		isSuccessGetLatestResult,
		isFetchingGetLatestResult,
	]);

	if (isLoadingExperimentResult) {
		return <Spinner />;
	} else if (!experimentResult) {
		return <div className="m-5">No Results available yet</div>;
	}

	const handleRefreshStopButton = () => {
		dispatch(updatePolling(false));
	};

	return (
		<div className="relative flex flex-col grow justify-between bg-[#F9FAFB]">
			<div
				className="absolute flex flex-col w-full h-full overflow-y-auto grow"
				ref={containerRef}
			>
				<div className="flex flex-row justify-left pt-4 mx-5">
					<div className="flex mt-4 min-h-[38px]">
						<ExperimentResultsMenu
							className="rounded-tl-lg"
							isSelected={openTab === 'Matrix'}
							title="Matrix"
							onClick={() => setOpenTab('Matrix')}
						/>
						<ExperimentResultsMenu
							className="rounded-tr-lg"
							isSelected={openTab === 'Inspect'}
							title="Inspect"
							onClick={() => setOpenTab('Inspect')}
						/>
					</div>
					{isLatestDesign === false && isBannerHidden === false && (
						<div className="flex grow justify-center mb-4 mx-8">
							<Banner
								isSelected={openTab === 'Inspect'}
								title="Note: This is not the latest/best design"
								onClick={() => setIsBannerHidden(true)}
							/>
						</div>
					)}
					{(isLatestDesign === true || isBannerHidden === true) && (
						<div className="flex grow"></div>
					)}

					<div className="flex mb-4">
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
							onClick={onReload}
							isDisabled={isLatestDesign}
						/>
					</div>
				</div>

				{openTab === 'Matrix' && (
					<ExperimentResultsMatrixTab
						experimentName={name}
						experimentScript={script}
						experimentResult={experimentResult}
					/>
				)}

				{openTab === 'Inspect' && (
					<ExperimentResultsInspectTab experimentResult={experimentResult} />
				)}

				{containerScroll > 300 && (
					<div className="fixed w-16 h-16 flex items-center justify-center bottom-5 right-5">
						<IconButton
							className="flex w-12 h-12 shadow-lg"
							type="primary"
							icon={ChevronUpIcon}
							iconSize={30}
							onClick={handleScrollUp}
						/>
					</div>
				)}
			</div>
		</div>
	);
};

export default ExperimentResults;
