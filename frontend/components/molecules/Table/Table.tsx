import TableRow from 'components/molecules/TableRow';
import { ReactElement } from 'react';

export type TableMapper<T, U = {}> = Array<{
	heading: string;
	columnName: string;
	renderSearch: (prop: T) => ReactElement;
	renderToggleSort: () => ReactElement;
	render: (prop: T, additionalData?: U) => string | number | ReactElement;
	className?: string;
}>;

export interface TableProps<T, U = {}> {
	data: T[];
	mapper: TableMapper<T, U>;
	additionalData?: U;
	rowClassName?: (row: T) => string;
	sortColumn?: (sortByColumn: string, sortDirection: string) => void;
}

function Table<T, U = {}>({
	data,
	mapper,
	additionalData,
	rowClassName,
	sortColumn,
}: TableProps<T, U>) {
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
					</tr>
				</thead>
				<tbody className="divide-y divide-gray-200 bg-white ">
					{data.map((row: T, index: number) => (
						<TableRow
							data={row}
							mapper={mapper}
							additionalData={additionalData}
							key={index}
							rowClassName={rowClassName && rowClassName(row)}
						/>
					))}
				</tbody>
			</table>
		</div>
	);
}

export default Table;
