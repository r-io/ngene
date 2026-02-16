import { Table, flexRender } from '@tanstack/react-table';
import { ReactNode } from 'react';

export interface IVerticalTable<T> {
	table: Table<T>;
	type?: 'default' | 'matrix';
}

function VerticalTable<T>({ table, type = 'default' }: IVerticalTable<T>) {
	const { headers } = table.getHeaderGroups()[0];

	const getVerticalHeaderClassName = (index: number) => {
		return index === 0 && type === 'matrix'
			? 'py-3 px-3 text-xs text-gray-800 border-r border-gray-300'
			: 'py-3 px-3 text-xs text-gray-800';
	};

	const getVerticalRow = (child: ReactNode, index: number) => {
		return index === 0 && type === 'matrix' ? (
			<th
				key={index}
				className="px-3 py-3 text-xs text-gray-900 border-r border-gray-200"
			>
				{child}
			</th>
		) : (
			<td key={index} className="px-3 py-3 text-sm text-center text-gray-900">
				{child}
			</td>
		);
	};

	return (
		<table className="my-4">
			<thead>
				<tr className="border-b border-gray-200 bg-gray-50">
					{headers.map((header, index) => (
						<th className={getVerticalHeaderClassName(index)} key={header.id}>
							{flexRender(header.column.columnDef.header, header.getContext())}
						</th>
					))}
				</tr>
			</thead>
			<tbody>
				{table.getRowModel().rows.map((row, index) => (
					<tr
						className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
						key={row.id}
					>
						{row
							.getVisibleCells()
							.map((cell, indexRow) =>
								getVerticalRow(
									flexRender(cell.column.columnDef.cell, cell.getContext()),
									indexRow
								)
							)}
					</tr>
				))}
			</tbody>
		</table>
	);
}

export default VerticalTable;
