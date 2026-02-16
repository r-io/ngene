import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { MinusIcon, PlusIcon } from '@heroicons/react/24/solid';
import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import ChoiceTaskFormattingModal from 'components/molecules/ChoiceTaskFormattingModal';
import ExperimentResultsChoiceTask from 'components/molecules/ExperimentResultsChoiceTask';
import Modal from 'components/molecules/Modal';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import leftArrowIcon from 'public/left-arrow-icon.svg';
import rightArrowIcon from 'public/right-arrow-icon.svg';
import WandSvg from 'public/wand-red.svg';
import React, { useEffect, useState } from 'react';
import {
	useLoadSettingQuery,
	useUpdateSettingMutation,
} from 'redux/api/experimentAPI';
import { useGetExperimentResultPropertyMutation } from 'redux/api/experimentResultAPI';
import { IChoiceFormatData, IChoiceSortData } from 'types/Experiment';
import {
	IChoiceTaskCell,
	IChoiceTaskData,
	IExperimentResult,
} from 'types/ExperimentResults';

export interface ExperimentResultsInspectTabProps {
	experimentResult: IExperimentResult;
}

const Droppable = dynamic(
	() => import('@hello-pangea/dnd').then((res) => res.Droppable),
	{ ssr: false }
);

const ExperimentResultsInspectTab: React.FC<
	ExperimentResultsInspectTabProps
> = ({ experimentResult }) => {
	const router = useRouter();
	const experimentId = Number(router.query.experimentId);

	const [isEditChoiceOpen, setIsEditChoiceOpen] = useState(false);
	const [activeCell, setActiveCell] = useState<IChoiceTaskCell | null>(null);

	const { data: setting, isSuccess: isSuccessLoadSetting } =
		useLoadSettingQuery(experimentId);
	const [getProperty, { data: propertyData, isSuccess: isSuccessGetProperty }] =
		useGetExperimentResultPropertyMutation();
	const [updateSetting] = useUpdateSettingMutation();

	const [page, setPage] = useState(0);
	const [maxPage, setMaxPage] = useState(0);
	const [choiceTaskData, setChoiceTaskData] = useState<IChoiceTaskData[]>([]);
	const [choiceFormatData, setChoiceFormatData] = useState<IChoiceFormatData[]>(
		[]
	);
	const [choiceSortData, setChoiceSortData] = useState<IChoiceSortData[]>([]);

	const [dndReady, setDndReady] = useState(false);
	useEffect(() => {
		if (typeof window !== 'undefined') {
			setDndReady(true);
		}
	}, []);

	const handleActiveCellClick = (
		cell: IChoiceTaskCell,
		isDoubleClick: boolean
	) => {
		setActiveCell(cell);
		if (isDoubleClick && !cell.emptyCell) {
			setIsEditChoiceOpen(true);
		}
	};

	const transformPropertyDataToChoiceTaskData = (
		page: number,
		formatData: IChoiceFormatData[],
		sortData: IChoiceSortData[]
	) => {
		if (!propertyData || !propertyData.Data) {
			return;
		}
		const alternatives: string[] = [];
		const attributes: string[] = [];
		Object.keys(propertyData.Data[page]).forEach((key) => {
			if (!key.includes('.') || key.includes('*')) {
				return;
			}
			const splittedKey = key.split('.');
			if (!alternatives.includes(splittedKey[0])) {
				alternatives.push(splittedKey[0]);
			}
			if (!attributes.includes(splittedKey[1])) {
				attributes.push(splittedKey[1]);
			}
		});

		let formattedSortData: IChoiceSortData[] = JSON.parse(
			JSON.stringify(sortData)
		);
		// add rows to sortData if not exist in attributes
		// only check if it has sortData
		if (formattedSortData) {
			const attributesInSortData = formattedSortData
				.map((sd) => sd.rows.map((r) => r.attribute))
				.flat();
			for (const attribute of attributes) {
				const isExist = attributesInSortData.includes(attribute);
				if (!isExist) {
					for (const sd of formattedSortData) {
						const isExistInPropertyData =
							`${sd.alternative}.${attribute}` in propertyData.Data[page];
						if (isExistInPropertyData) {
							sd.rows.push({
								order: sd.rows.length + 1,
								attribute,
							});
						} else {
							sd.rows.push({
								order: sd.rows.length + 1,
								attribute: '#empty',
							});
						}
					}
				}
			}
		}

		const choiceTaskDatalength =
			alternatives.length > formattedSortData.length
				? alternatives.length
				: formattedSortData.length;
		const newChoiceTaskData: IChoiceTaskData[] = new Array(choiceTaskDatalength)
			.fill('')
			.map((x) => ({
				id: -1,
				name: x,
				tasks: [],
			}));

		const formatHeaderData = formatData.find(
			(fd) => fd.attribute === '#alternatives'
		);

		alternatives.forEach((alternative, indexAlternative) => {
			const selectedSortData = formattedSortData.find(
				(sd) => sd.alternative === alternative
			);
			const newChoiceTaskCells: IChoiceTaskCell[] = new Array(
				(selectedSortData?.rows.length || 0) + 1
			)
				.fill('')
				.map((x, index) => ({
					id: index.toString(),
					attributeLabel: x,
					description: x,
					value: x,
					valueOriginal: x,
					emptyCell: true,
				}));

			const selectedFormatHeaderRow = formatHeaderData?.rows.find(
				(row) => row.value === alternative
			);
			newChoiceTaskCells[selectedSortData?.order || 0] = {
				id: alternative,
				attributeLabel: '',
				value: alternative,
				valueOriginal: alternative,
				description: selectedFormatHeaderRow
					? selectedFormatHeaderRow.description
					: alternative,
				header: true,
			};

			attributes.forEach((attribute, index) => {
				const columnName = `${alternative}.${attribute}`;
				if (!propertyData.Data || !propertyData.Data[page]) {
					return;
				}
				const selectedFormatData = formatData.find(
					(fd) => fd.attribute === attribute
				);
				const value = propertyData.Data[page][columnName];
				const valueRow = selectedFormatData?.rows.find(
					(row) => row.value === value?.toString()
				);

				const valueDescription = valueRow?.description;
				const valueOriginal = valueRow?.value;

				const newChoiceTaskCell = {
					id: value ? columnName : `#empty-${alternative}-${index}`,
					attributeLabel: value ? attribute : '#empty',
					description: value
						? selectedFormatData?.description || attribute
						: '#empty',
					value:
						typeof valueDescription === 'string'
							? valueDescription
							: value || '-',
					valueOriginal: valueOriginal || '-',
					emptyCell: !value,
				};
				const selectedSortRowData = selectedSortData?.rows.find(
					(row) => row.attribute === attribute
				);
				if (selectedSortRowData) {
					newChoiceTaskCells[selectedSortRowData.order] = newChoiceTaskCell;
				} else if (!sortData.length) {
					newChoiceTaskCells.push(newChoiceTaskCell);
				}
			});

			const emptyPlaces: number[] =
				selectedSortData?.rows
					.map((row) => {
						if (row.attribute === '#empty') {
							return row.order;
						} else {
							return -1;
						}
					})
					.filter((row) => row > -1) || [];

			while (emptyPlaces.length) {
				newChoiceTaskCells[emptyPlaces[0]] = {
					id: `#empty-${alternative}-${emptyPlaces[0]}`,
					attributeLabel: '#empty',
					description: '#empty',
					value: '-',
					valueOriginal: '-',
					emptyCell: true,
				};
				emptyPlaces.shift();
			}

			const filteredNewChoiceTaskCells = newChoiceTaskCells.filter(
				(ct) => ct.header || ct.attributeLabel.length
			);

			const selectedIndex = selectedSortData
				? selectedSortData.column
				: newChoiceTaskData.findIndex((item) => item.id === -1);
			if (selectedIndex > -1) {
				newChoiceTaskData[selectedIndex] = {
					id: indexAlternative,
					name: alternative,
					tasks: filteredNewChoiceTaskCells,
				};
			} else {
				newChoiceTaskData.push({
					id: indexAlternative,
					name: alternative,
					tasks: filteredNewChoiceTaskCells,
				});
			}
		});

		setChoiceTaskData(newChoiceTaskData.filter((ct) => ct.tasks.length));
	};

	const updateChoiceFormatData = () => {
		if (!propertyData || !propertyData.Data) {
			return;
		}
		const alternatives: string[] = [];
		const attributes: Record<string, string[]> = {};
		propertyData.Data.map((pr) => {
			Object.keys(pr).forEach((key) => {
				if (!key.includes('.')) {
					return;
				}
				const splittedKey = key.split('.');

				const alternative = splittedKey[0];
				if (!alternatives.includes(alternative)) {
					alternatives.push(alternative);
				}

				const attributeKey = splittedKey[1];
				const attributeValue = pr[key];
				if (!attributeValue) {
					return;
				}

				if (!attributes[attributeKey]) {
					attributes[attributeKey] = [attributeValue];
				} else if (!attributes[attributeKey].includes(attributeValue)) {
					attributes[attributeKey].push(attributeValue);
				}
			});
		});
		attributes['#alternatives'] = alternatives;

		const newChoiceFormatData: IChoiceFormatData[] = JSON.parse(
			JSON.stringify(choiceFormatData)
		);
		Object.keys(attributes).map((attributeKey) => {
			let indexAttributeKey = newChoiceFormatData.findIndex(
				(fd) => fd.attribute === attributeKey
			);
			if (indexAttributeKey === -1) {
				indexAttributeKey = newChoiceFormatData.length;
				newChoiceFormatData.push({
					attribute: attributeKey,
					description: attributeKey,
					rows: [],
				});
			}

			attributes[attributeKey].map((attributeValue) => {
				const indexAttributeValue = newChoiceFormatData[
					indexAttributeKey
				].rows.findIndex((row) => row.value === attributeValue.toString());
				if (indexAttributeValue === -1) {
					newChoiceFormatData[indexAttributeKey].rows.push({
						description: attributeValue.toString(),
						value: attributeValue.toString(),
					});
				}
			});

			newChoiceFormatData[indexAttributeKey].rows.sort((a, b) =>
				a.value.localeCompare(b.value)
			);
		});

		setChoiceFormatData(newChoiceFormatData);
	};

	useEffect(() => {
		if (experimentResult) {
			const selectedProperty = experimentResult.data.PropertyResults.find(
				(pr) => pr.Name === 'Choice Tasks'
			);
			if (!selectedProperty) {
				return;
			}
			getProperty({
				experimentResultId: experimentResult.id,
				propertyId: selectedProperty.Id,
			});
		}
	}, [experimentResult, getProperty]);

	useEffect(() => {
		if (isSuccessGetProperty && isSuccessLoadSetting) {
			transformPropertyDataToChoiceTaskData(
				0,
				choiceFormatData,
				choiceSortData
			);
			setMaxPage(propertyData?.Data?.length || 0);
			updateChoiceFormatData();
		}
		// eslint-disable-next-line
	}, [propertyData, isSuccessGetProperty, isSuccessLoadSetting]);

	useEffect(() => {
		if (isSuccessLoadSetting) {
			setChoiceFormatData(setting.format);
			setChoiceSortData(setting.sort);
		}
	}, [setting, isSuccessLoadSetting, setChoiceFormatData, setChoiceSortData]);

	const handleChangePage = (addPage: number) => {
		const newPage = page + addPage;
		setPage(newPage);
		transformPropertyDataToChoiceTaskData(
			newPage,
			choiceFormatData,
			choiceSortData
		);
	};

	const handleChangeFormat = (newChoiceFormatData: IChoiceFormatData[]) => {
		setChoiceFormatData([...newChoiceFormatData]);
		updateSetting({
			experimentId,
			format: newChoiceFormatData,
			sort: choiceSortData,
		});
		transformPropertyDataToChoiceTaskData(
			page,
			newChoiceFormatData,
			choiceSortData
		);
	};

	const getChoiceSortData = () => {
		const newChoiceSortData: IChoiceSortData[] = [];
		choiceTaskData.forEach((ct, index) => {
			newChoiceSortData.push({
				alternative: ct.name,
				order: 0,
				column: index,
				rows: [],
			});

			ct.tasks.forEach((task, taskIndex) => {
				if (task.header) {
					newChoiceSortData[index].order = taskIndex;
				} else {
					newChoiceSortData[index].rows.push({
						attribute: task.attributeLabel,
						order: taskIndex,
					});
				}
			});
		});

		return newChoiceSortData;
	};

	const handleDragColumn = (result: DropResult) => {
		const startIndex = result.source.index;
		const endIndex = result.destination?.index;
		if (endIndex !== undefined && startIndex !== endIndex) {
			const [removed] = choiceTaskData.splice(startIndex, 1);
			choiceTaskData.splice(endIndex, 0, removed);

			const newChoiceSortData: IChoiceSortData[] = getChoiceSortData();
			setChoiceSortData([...newChoiceSortData]);
			updateSetting({
				experimentId,
				format: choiceFormatData,
				sort: newChoiceSortData,
			});
		}
	};

	const handleDragRow = (id: number, source: number, destination: number) => {
		const selectedChoiceTask = choiceTaskData.find((ct) => ct.id === id);
		if (selectedChoiceTask) {
			const [removed] = selectedChoiceTask.tasks.splice(source, 1);
			selectedChoiceTask.tasks.splice(destination, 0, removed);

			const newChoiceSortData: IChoiceSortData[] = getChoiceSortData();
			setChoiceSortData([...newChoiceSortData]);
			updateSetting({
				experimentId,
				format: choiceFormatData,
				sort: newChoiceSortData,
			});
		}
	};

	const getSelectedRowNumber = () => {
		if (!activeCell) {
			return -1;
		}
		let index = -1;
		choiceTaskData.forEach((taskData) => {
			const newIndex = taskData.tasks.findIndex(
				(task) => task.id === activeCell.id
			);
			if (newIndex > index) {
				index = newIndex;
			}
		});
		return index;
	};

	const getIfAllRowIsEmpty = () => {
		if (!activeCell?.emptyCell) {
			return false;
		}
		const index = getSelectedRowNumber();
		if (index === -1) {
			return false;
		}
		let isAllEmpty = true;
		choiceTaskData.forEach((taskData) => {
			if (!taskData.tasks[index].emptyCell) {
				isAllEmpty = false;
			}
		});
		return isAllEmpty;
	};

	const handleRemoveRow = () => {
		const indexRow = getSelectedRowNumber();

		choiceTaskData.forEach((ct) => {
			ct.tasks.splice(indexRow, 1);
		});

		const newChoiceSortData: IChoiceSortData[] = getChoiceSortData();
		setChoiceSortData([...newChoiceSortData]);
		setActiveCell(null);

		updateSetting({
			experimentId,
			format: choiceFormatData,
			sort: newChoiceSortData,
		});
	};

	const handleAddRow = () => {
		const indexRow = getSelectedRowNumber();
		choiceTaskData.forEach((ct) => {
			ct.tasks.splice(indexRow + 1, 0, {
				id: `#empty-${ct.id}-${Math.random()}`,
				attributeLabel: '#empty',
				description: '#empty',
				value: '-',
				valueOriginal: '-',
				emptyCell: true,
			});
		});
		const newChoiceSortData: IChoiceSortData[] = getChoiceSortData();
		setChoiceSortData([...newChoiceSortData]);
		updateSetting({
			experimentId,
			format: choiceFormatData,
			sort: newChoiceSortData,
		});
	};

	return (
		<div className="flex flex-col bg-gray-200 mx-5 p-4 space-x-5 h-full">
			<div className="flex flex-col space-y-2 w-full">
				<div className="bg-white flex w-full h-full">
					<div className="mx-8 mt-8 w-full overflow-x-auto">
						<DragDropContext onDragEnd={handleDragColumn}>
							{dndReady && (
								<Droppable droppableId={`drag-col`} direction="horizontal">
									{(provided) => (
										<div
											className="flex flex-row space-x-3"
											{...provided.droppableProps}
											ref={provided.innerRef}
										>
											{choiceTaskData.map((choice, index) => {
												return (
													<ExperimentResultsChoiceTask
														key={choice.id}
														data={choice}
														activeCell={activeCell}
														index={index}
														onCellClick={handleActiveCellClick}
														onDrag={handleDragRow}
													/>
												);
											})}
										</div>
									)}
								</Droppable>
							)}
						</DragDropContext>
						<div className="flex flex-row my-12 space-x-2 pl-48">
							<ButtonWithIcon
								className="mx-0"
								type="primary"
								title="Prev"
								icon={leftArrowIcon}
								iconSize={12}
								onClick={() => handleChangePage(-1)}
								isDisabled={page === 0}
							/>
							<Text
								className="flex items-center justify-center w-12"
								type="bold"
							>{`${page + 1}/${maxPage}`}</Text>
							<ButtonWithIcon
								className="mx-0"
								type="primary"
								title=" Next"
								icon={rightArrowIcon}
								iconSize={12}
								onClick={() => handleChangePage(1)}
								isDisabled={page + 1 === maxPage}
							/>
							<ButtonWithIcon
								className="mx-3"
								type="secondary"
								title="Format Selected Cell"
								icon={WandSvg}
								iconSize={16}
								onClick={() => setIsEditChoiceOpen(true)}
								isDisabled={!activeCell || activeCell.emptyCell}
							/>
							<ButtonWithIcon
								className="mx-3"
								type="secondary"
								title="Remove Empty Row"
								icon={MinusIcon}
								iconSize={16}
								onClick={handleRemoveRow}
								isDisabled={!getIfAllRowIsEmpty()}
							/>
							<ButtonWithIcon
								className="mx-3"
								type="secondary"
								title="Add Empty Row"
								icon={PlusIcon}
								iconSize={16}
								onClick={handleAddRow}
							/>
						</div>
					</div>
				</div>
			</div>
			<Modal
				open={isEditChoiceOpen}
				setOpen={setIsEditChoiceOpen}
				size="2xl"
				shiftRight
			>
				<ChoiceTaskFormattingModal
					setIsEditChoiceOpen={setIsEditChoiceOpen}
					onChangeFormat={handleChangeFormat}
					formatData={choiceFormatData}
					activeCell={activeCell}
				/>
			</Modal>
		</div>
	);
};

export default ExperimentResultsInspectTab;
