import ExperimentResultsAccordions from 'components/organisms/ExperimentResultsAccordions';
import ExperimentResultsTables from 'components/organisms/ExperimentResultsTables';
import React, { useEffect, useState } from 'react';
import { useGetExperimentResultPropertyMutation } from 'redux/api/experimentResultAPI';
import {
	IExperimentResult,
	IExperimentResultSettings,
} from 'types/ExperimentResults';

export interface ExperimentResultsMatrixTabProps {
	experimentName: string;
	experimentScript: string;
	experimentResult: IExperimentResult;
}

const ExperimentResultsMatrixTab: React.FC<ExperimentResultsMatrixTabProps> = ({
	experimentName,
	experimentScript,
	experimentResult,
}) => {
	const [getProperty, { data, isSuccess }] =
		useGetExperimentResultPropertyMutation();
	const [settings, setSettings] = useState<IExperimentResultSettings>({});
	const [updatedExperimentResult, setUpdatedExperimentResult] =
		useState<IExperimentResult>({ ...experimentResult });

	useEffect(() => {
		const isDescendant: (childId: number, parentId: number) => boolean = (
			childId,
			parentId
		) => {
			const child = updatedExperimentResult.data.PropertyResults.find(
				(pr) => pr.Id === childId
			);
			if (!child || child.ParentId === -1) {
				return false;
			}
			if (child.ParentId === parentId) {
				return true;
			}
			return isDescendant(child.ParentId, parentId);
		};

		const obj: IExperimentResultSettings = {};

		updatedExperimentResult.data.PropertyResults.filter(
			(pr) => pr.ParentId === -1
		).forEach((pr) => {
			const items: number[] = [];
			updatedExperimentResult.data.PropertyResults.filter(
				(pr) => pr.IsDefaultProperty
			).forEach((pr2) => {
				if (isDescendant(pr2.Id, pr.Id)) {
					items.push(pr2.Id);
				} else if (pr2.Id === pr.Id) {
					items.push(pr2.Id);
				}
			});
			obj[pr.Id] = { items };
		});

		setSettings(obj);
		// eslint-disable-next-line
	}, []);

	const handleChangeSetting = (id: number, items: number[]) => {
		const newSettings = { ...settings };
		items.sort((a, b) => a - b);
		newSettings[id] = {
			items,
		};
		setSettings(newSettings);

		const selectedPr = updatedExperimentResult.data.PropertyResults.find(
			(pr) => items.includes(pr.Id) && !pr.IsDefaultProperty
		);
		if (selectedPr) {
			getProperty({
				experimentResultId: updatedExperimentResult.id,
				propertyId: selectedPr.Id,
			});
		}
	};

	useEffect(() => {
		if (isSuccess && data) {
			const newUpdatedExperimentResult = { ...updatedExperimentResult };
			newUpdatedExperimentResult.data = {
				...newUpdatedExperimentResult.data,
			};
			newUpdatedExperimentResult.data.PropertyResults = [
				...newUpdatedExperimentResult.data.PropertyResults,
			];

			const index = newUpdatedExperimentResult.data.PropertyResults.findIndex(
				(pr) => pr.Id === data.Id
			);
			if (index > -1) {
				newUpdatedExperimentResult.data.PropertyResults[index] = {
					...newUpdatedExperimentResult.data.PropertyResults[index],
				};
				newUpdatedExperimentResult.data.PropertyResults[index].Data = data.Data;
				newUpdatedExperimentResult.data.PropertyResults[
					index
				].IsDefaultProperty = true;
				setUpdatedExperimentResult({ ...newUpdatedExperimentResult });
			}
		}
		// eslint-disable-next-line
	}, [data, isSuccess]);

	return (
		<div className="flex p-4 mx-5 space-x-5 bg-gray-200">
			<div className="flex flex-col space-y-2 overflow-x-auto basis-4/5">
				<ExperimentResultsTables
					experimentName={experimentName}
					experimentScript={experimentScript}
					experimentResult={updatedExperimentResult}
					settings={settings}
				/>
			</div>

			<div className="flex flex-col space-y-2 basis-1/5">
				<ExperimentResultsAccordions
					experimentResult={updatedExperimentResult}
					settings={settings}
					onChangeSetting={handleChangeSetting}
				/>
			</div>
		</div>
	);
};

export default ExperimentResultsMatrixTab;
