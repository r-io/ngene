import 'react-tooltip/dist/react-tooltip.css';

import { StopIcon } from '@heroicons/react/24/outline';
import { QuestionMarkCircleIcon } from '@heroicons/react/24/solid';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import loadingCircleIcon from 'public/loading-circle-icon.svg';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Tooltip } from 'react-tooltip';
import { useUpdateExperimentMutation } from 'redux/api/experimentAPI';
import { useAppSelector } from 'redux/hooks';
import { updateStatus } from 'redux/slices/projectSlice';
import { IExperiment, IExperimentPayload } from 'types/Experiment';

import IconImage from '../IconImage';

interface IButtonStopExperimentProps {
	experimentId: number;
	onRefresh?: () => void;
}

const ButtonStopExperiment: React.FC<IButtonStopExperimentProps> = ({
	experimentId,
	onRefresh,
}) => {
	const dispatch = useDispatch();

	const [updateExperiment, { isSuccess }] = useUpdateExperimentMutation();
	const [currentExperiment, setCurrentExperiment] = useState<IExperiment>();
	const experiments: IExperiment[] = useAppSelector(
		(state) => state.project.experiments
	);
	const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);
	useEffect(() => {
		if (experiments) {
			const currentExperiment = experiments.find(
				(exp) => exp.id === experimentId
			);
			setCurrentExperiment(currentExperiment);

			if (currentExperiment?.status === 'stopping') {
				if (!timeoutId) {
					const newTimeoutId = setTimeout(() => {
						if (experimentId) {
							updateExperiment({
								id: experimentId,
								status: 'stopped',
							} as IExperimentPayload);
						}
					}, 10000);
					setTimeoutId(newTimeoutId);
				}
			} else if (timeoutId) {
				clearTimeout(timeoutId);
				setTimeoutId(null);
			}
		}
		// eslint-disable-next-line
	}, [experiments, experimentId]);

	const isSearchLoading = currentExperiment?.status === 'loading';

	const handleStopSearch = () => {
		if (experimentId) {
			dispatch(updateStatus({ experimentId, status: 'stopping' }));
			updateExperiment({
				id: experimentId,
				status:
					currentExperiment?.status === 'loading' ? 'stopping' : 'pending',
			} as IExperimentPayload);
		}
	};

	useEffect(() => {
		if (isSuccess && onRefresh) {
			onRefresh();
			setTimeout(() => {
				onRefresh();
			}, 1000);
			setTimeout(() => {
				onRefresh();
			}, 3000);
		}
		// eslint-disable-next-line
	}, [isSuccess]);

	return (
		<>
			<div className="flex flex-row">
				<ButtonWithIcon
					className="mx-0"
					iconAnimation={`${!isSearchLoading && 'animate-spin fill-current'}`}
					icon={isSearchLoading ? StopIcon : loadingCircleIcon}
					title={
						isSearchLoading ? 'Stop Search' : currentExperiment?.status || ''
					}
					onClick={handleStopSearch}
					isDisabled={!isSearchLoading}
				/>
				{currentExperiment?.status === 'preparing' && (
					<>
						<div
							className="flex items-center absolute right-5 justify-center"
							data-tooltip-id="button-status-tooltip"
							data-tooltip-content="We are preparing resources for you to run the script. Please wait for a few more seconds!"
						>
							<IconImage
								className="text-primary animate-bounce hover:animate-none"
								icon={QuestionMarkCircleIcon}
								iconSize={25}
							/>
						</div>
					</>
				)}
			</div>
			<Tooltip className="z-10" id="button-status-tooltip" place={'bottom'} />
		</>
	);
};

export default ButtonStopExperiment;
