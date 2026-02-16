import Text from 'components/atoms/Text';
import AccordionMenu from 'components/molecules/AccordionMenu';
import React from 'react';
import {
	IExperimentResult,
	IExperimentResultProperty,
	IExperimentResultSettings,
} from 'types/ExperimentResults';

export interface IExperimentResultsAccordions {
	experimentResult: IExperimentResult;
	settings: IExperimentResultSettings;
	onChangeSetting: (id: number, items: number[]) => void;
}

const ExperimentResultsAccordions: React.FC<IExperimentResultsAccordions> = ({
	experimentResult,
	settings,
	onChangeSetting,
}) => {
	// Todo: Review and remove the 'block' logic from the ngene scripts
	// so the frontend does not need to ignore the menu item.
	const designAccordionMenus = experimentResult.data.PropertyResults.filter(
		(pr) => pr.ParentId === -1 && pr.PropertyId.startsWith('Design|')
	);

	const modelAccordionMenus = experimentResult.data.PropertyResults.filter(
		(pr) => pr.ParentId === -1 && !pr.PropertyId.startsWith('Design|')
	);

	const hasChild: (id: number) => boolean = (id) => {
		return (
			experimentResult.data.PropertyResults.filter((pr) => pr.ParentId === id)
				.length > 0
		);
	};

	const isDescendant: (childId: number, parentId: number) => boolean = (
		childId,
		parentId
	) => {
		const child = experimentResult.data.PropertyResults.find(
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

	const getAccordionModelTabItems = (
		accordionMenus: IExperimentResultProperty[],
		index: number
	) => {
		const id = accordionMenus[index].Id;
		const results = experimentResult.data.PropertyResults.filter(
			(pr) => pr.ParentId === id && hasChild(pr.Id)
		)
			.map((pr) => ({
				id: pr.Id,
				name: pr.Name,
				default: pr.IsDefaultProperty,
				parent: pr.ParentId,
			}))
			.sort((a, b) => a.id - b.id);

		return results;
	};

	const getAccordionMenuItems = (
		accordionMenus: IExperimentResultProperty[],
		index: number
	) => {
		const id = accordionMenus[index].Id;
		if (!settings[id]) {
			return [];
		}
		return experimentResult.data.PropertyResults.filter(
			(pr) =>
				isDescendant(pr.Id, id) &&
				!hasChild(pr.Id) &&
				(pr.ParentId === id || settings[id].items.includes(pr.ParentId)) &&
				!pr.PropertyId.includes('Design sorted by block')
		).map((pr) => ({
			id: pr.Id,
			name: pr.Name,
			default: pr.IsDefaultProperty,
			parent: pr.ParentId,
		}));
	};

	const handleChangeSetting = (id: number, items: number[]) => {
		onChangeSetting(
			id,
			items.filter((item) => {
				if (item === id) {
					return true;
				}

				const child = experimentResult.data.PropertyResults.find(
					(pr) => pr.Id === item && (pr.Id !== id || pr.Name === 'Design')
				);
				return child ? true : false;
			})
		);
	};

	return (
		<>
			<div className="flex flex-col bg-white rounded drop-shadow">
				<div className="flex justify-center p-2 bg-gray-800 rounded-t">
					<Text className="text-xs" type="bold" color="text-gray-300">
						Design
					</Text>
				</div>
				{designAccordionMenus.map((item, index) => (
					<AccordionMenu
						key={item.Id}
						className={'border-b'}
						id={item.Id}
						tabs={[]}
						items={getAccordionMenuItems(designAccordionMenus, index)}
						title={item.Name}
						onChange={handleChangeSetting}
					/>
				))}
			</div>

			<div className="flex flex-col bg-white rounded drop-shadow">
				<div className="flex justify-center p-2 bg-gray-800 rounded-t">
					<Text className="text-xs" type="bold" color="text-gray-300">
						Model
					</Text>
				</div>
				{modelAccordionMenus.map((item, index) => (
					<AccordionMenu
						key={item.Id}
						className={'border-b'}
						id={item.Id}
						tabs={getAccordionModelTabItems(modelAccordionMenus, index)}
						items={getAccordionMenuItems(modelAccordionMenus, index)}
						title={item.Name}
						onChange={handleChangeSetting}
					/>
				))}
			</div>
		</>
	);
};

export default ExperimentResultsAccordions;
