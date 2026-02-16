import { ReactElement, useState } from 'react';
import { ILicenseDetails } from 'types/UserLicense';
import FreeLicenseTableRow from '../FreeLicenseTableRow';

export type FreeLicenseTableMapper<T, U = {}> = Array<{
	heading: string;
	columnName: string;
	renderSearch: (prop: ILicenseDetails) => ReactElement;
	renderToggleSort: () => ReactElement;
	render: (prop: T, additionalData?: U) => string | number | ReactElement;
	className?: string;
}>;

export interface FreeLicenseTableProps<T, U = {}> {
	data: ILicenseDetails[];
	mapper: FreeLicenseTableMapper<ILicenseDetails, U>;
	additionalData?: U;
	rowClassName?: (row: ILicenseDetails) => string;
	sortColumn?: (sortByColumn: string, sortDirection: string) => void;
}

function FreeLicenseTable<T, U = {}>({
	data,
	mapper,
	additionalData,
	rowClassName,
	sortColumn,
}: FreeLicenseTableProps<T, U>) {

	const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());


	const groupBy = (array: ILicenseDetails[], key: string) => {
		return array.reduce((result:{ [key: string]: ILicenseDetails[] }, currentItem) => {
			// Get the category value
			var category:string = currentItem.license.license_number;
			
			if(!category){
				// Null license number
				category = 'no_license_number-0'
			}

			// If the category does not exist in the result, create an array for it
			if (category && !result[category.slice(0,category.length-1)]) {
				result[category.slice(0,category.length-1)] = [];
			}
			
			// Push the current item into the correct category array
			result[category.slice(0,category.length-1)].push(currentItem);

			return result;
		}, {}); // Start with an empty object
	};
	
	const groupedData = groupBy(data, 'license_number');

	const toggleCategory = (category: string) => {

		setExpandedCategories(prev => {
			const newSet = new Set(prev);
			if (newSet.has(category)) {
				newSet.delete(category); // Collapse
			} else {
				newSet.add(category); // Expand
			}
			return newSet;
		});
	};

	return (
		<div
			className={`
				flex flex-col w-full min-w-full align-middle 
				overflow-visible shadow ring-1 ring-black ring-opacity-5 rounded-lg
			`}
		>
			<table className="divide-y divide-gray-300 w-full ">
				<thead className="bg-gray-100">
					<tr>
						{mapper.map((map) => (
							<>
								<th
									scope="col"
									className="py-3.5 text-left text-sm font-semibold text-gray-900 sm:pl-4 align-bottom"
									key={map.heading}
								>
									<div className="flex w-32">
										{map.heading}
										{map.renderToggleSort()}
									</div>
									{map.renderSearch(data[0])}
									{/* Button to be updated once sort implemented */}
									{/* <ButtonWithIcon
										title=""
										icon={ArrowDownIcon}
										onClick={() => sortColumn!(map.columnName, 'desc')}
									></ButtonWithIcon> */}
									
								</th>
							</>
						))}
						<th 
						className=" w-32 py-3.5 text-left text-sm font-semibold text-gray-900 sm:pl-4 align-bottom">
							{'Number'}
						</th>
						<th 
						className="w-20 py-3.5 text-left text-sm font-semibold text-gray-900 sm:pl-4 align-bottom">
							{''}
						</th>

					</tr>
				</thead>
				{Object.keys(groupedData).map((category) => (

					<tbody className={`divide-y divide-gray-200 bg-white` } 
					id={category} 
					key={category}
					>
						{!expandedCategories.has(category) && (
								<FreeLicenseTableRow
									data={groupedData[category][0]}
									mapper={mapper}
									additionalData={additionalData}
									key={groupedData[category][0].license.id}
									rowClassName={rowClassName && rowClassName(groupedData[category][0])}
									isGroup={true} 
									groupCount={groupedData[category].length}
									onExpand= {() => 
										{
											if(groupedData[category].length===1){
												return;
											}
											toggleCategory(category)}
										}
									/>
						)}
						{expandedCategories.has(category) && (
								<FreeLicenseTableRow
									data={groupedData[category][0]}
									mapper={mapper}
									additionalData={additionalData}
									key={groupedData[category][0].license.id}
									rowClassName={rowClassName && rowClassName(groupedData[category][0])}
									isGroup={true} 
									isExpanded={true}
									groupCount={groupedData[category].length}
									onExpand= {() => 
										{
											if(groupedData[category].length===1){
												return;
											}
											toggleCategory(category)}
										}
									/>
						)}
						{expandedCategories.has(category) && groupedData[category].map((item: ILicenseDetails) => (
								<FreeLicenseTableRow
									data={item}
									mapper={mapper}
									additionalData={additionalData}
									key={category}
									groupCount={groupedData[category].length}
									rowClassName={rowClassName && rowClassName(item) } />
							))} 
		
					</tbody>
				))}
			</table>
		</div>
	);
}

export default FreeLicenseTable;
