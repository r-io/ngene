import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import ExperimentResultsTable from 'components/molecules/ExperimentResultsTable';
import ExperimentResultsTableContainer from 'components/molecules/ExperimentResultsTableContainer';
import excelIcon from 'public/excel.svg';
import importDesignIcon from 'public/import-design-icon.svg';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import XLSX from 'sheetjs-style';
import {
	IExperimentResult,
	IExperimentResultSettings,
} from 'types/ExperimentResults';

interface IExperimentResultsMap {
	[id: string]: {
		name: string;
		subtitle?: string;
		data: Record<string, string | null>[] | null;
		default: boolean;
	};
}

export interface IExperimentResultsTables {
	experimentName: string;
	experimentScript: string;
	experimentResult: IExperimentResult;
	settings: IExperimentResultSettings;
}

const ExperimentResultsTables: React.FC<IExperimentResultsTables> = ({
	experimentName,
	experimentScript,
	experimentResult,
	settings,
}) => {
	const [tableMapping, setTableMapping] = useState<IExperimentResultsMap>({});

	useEffect(() => {
		const newTableMapping = { ...tableMapping };
		experimentResult.data.PropertyResults.forEach((pr) => {
			const spliitedPropertyId = pr.PropertyId.split('|');
			let middlePropertyId;
			if (spliitedPropertyId.length === 3) {
				middlePropertyId = spliitedPropertyId[1];
			}
			newTableMapping[pr.Id.toString()] = {
				name: pr.Name,
				subtitle: middlePropertyId,
				data: pr.Data,
				default: pr.IsDefaultProperty,
			};
		});
		setTableMapping(newTableMapping);
		// eslint-disable-next-line
	}, [experimentResult]);

	const getLinkId = (id: string, name: string) => {
		return `${id}-${name.replaceAll(' ', '-').toLowerCase()}`;
	};

	const handleExportExcel = () => {
		const book = XLSX.utils.book_new();

		let nameSheetMap: Record<
			string,
			{
				sheet: XLSX.WorkSheet;
				row: number;
			}
		> = {};

		Object.keys(settings).forEach((id) => {
			settings[Number(id)].items.map((childId) => {
				const isColumnNameRequired = Boolean(tableMapping[childId].subtitle);
				const sheetName = `${tableMapping[id].name} | ${
					isColumnNameRequired
						? tableMapping[childId].subtitle
						: tableMapping[childId].name
				}`;

				let sheet;
				if (nameSheetMap[sheetName]) {
					sheet = nameSheetMap[sheetName];
				} else {
					sheet = XLSX.utils.aoa_to_sheet([]);
					nameSheetMap[sheetName] = {
						sheet: XLSX.utils.aoa_to_sheet([]),
						row: 0,
					};
					sheet = nameSheetMap[sheetName];
				}

				if (tableMapping[childId] && tableMapping[childId].data) {
					const rows = tableMapping[childId].data || [];
					const headers = Object.keys(rows[0]);

					XLSX.utils.sheet_add_json(sheet, rows, {
						header: headers,
						origin: {
							c: isColumnNameRequired ? 1 : 0,
							r: nameSheetMap[sheetName].row,
						},
					});

					if (isColumnNameRequired) {
						XLSX.utils.sheet_add_aoa(sheet, [[tableMapping[childId].name]], {
							origin: {
								c: 0,
								r: nameSheetMap[sheetName].row,
							},
						});
					}

					nameSheetMap[sheetName].row += rows.length + 3;
				}
			});
		});

		const nameKeys = Object.keys(nameSheetMap);
		if (nameKeys.length === 0) {
			toast.error('No available result to export');
			return;
		}
		nameKeys.map((name) => {
			if (nameSheetMap[name].row > 0) {
				let truncatedName = name.length >= 31 ? name.substring(0, 30) : name;
				truncatedName = truncatedName.replaceAll(':', '_').replaceAll(';', '_');
				XLSX.utils.book_append_sheet(book, nameSheetMap[name], truncatedName);
			}
		});

		XLSX.writeFile(book, `${experimentName}.xlsx`);
	};

	const handleExportDesign = () => {
		const choiceTask = experimentResult.data.PropertyResults.find(
			(pr) => pr.Name === 'Choice Tasks'
		)?.Data;

		if (!choiceTask) {
			toast.error('No available Choice Task to export');
			return;
		}

		let ngd = '';
		const keys = Object.keys(choiceTask[0]);
		ngd += 'Design\t';
		keys.map((key) => {
			ngd += key + '\t';
		});
		ngd += '\r\n';

		choiceTask.map((task) => {
			ngd += '1\t';
			keys.map((key) => {
				ngd += task[key] + '\t';
			});
			ngd += '\r\n';
		});

		ngd += '||||||||||\r\n';
		ngd += experimentScript;

		const blob = new Blob([ngd], { type: 'text/plain' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.download = `${experimentName}.ngd`;
		link.href = url;
		link.click();
	};

	return (
		<>
			<div className="flex items-start justify-start p-2 bg-white rounded drop-shadow">
				<ButtonWithIcon
					className="mx-0"
					type="script"
					title="Export to Excel"
					icon={excelIcon}
					onClick={handleExportExcel}
				/>
				<ButtonWithIcon
					className="mx-0"
					type="script"
					title="Export to Design"
					icon={importDesignIcon}
					onClick={handleExportDesign}
				/>
			</div>
			{Object.keys(settings).map((id) => (
				<>
					{settings[Number(id)].items.map((childId) => {
						if (!tableMapping[childId]) {
							return null;
						}
						if (tableMapping[childId].data || !tableMapping[childId].default) {
							const link =
								tableMapping[childId].name === 'Design'
									? undefined
									: tableMapping[childId].name;
							return (
								<ExperimentResultsTableContainer
									key={childId}
									title={tableMapping[id].name}
									subtitle={tableMapping[childId].subtitle}
									link={link}
									linkId={getLinkId(id, tableMapping[childId].name)}
								>
									{tableMapping[childId].default ? (
										<ExperimentResultsTable data={tableMapping[childId].data} />
									) : (
										<Text>Loading...</Text>
									)}
								</ExperimentResultsTableContainer>
							);
						}
						return null;
					})}
				</>
			))}
		</>
	);
};

export default ExperimentResultsTables;
