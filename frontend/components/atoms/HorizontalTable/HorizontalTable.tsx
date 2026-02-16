import { Table, flexRender } from '@tanstack/react-table';
import React, { ReactNode } from 'react';

export interface IHorizontalTable<T> {
	table: Table<T>;
	type?: 'default' | 'matrix';
}

function HorizontalTable<T>({ table, type = 'default' }: IHorizontalTable<T>) {
	const { headers } = table.getHeaderGroups()[0];

	const getHorizontalHeaderClassName = (index: number) => {
		return index === 0 && type === 'matrix'
			? 'py-3 px-3 text-xs text-gray-800 border-r border-b border-gray-300 '
			: 'py-3 px-3 text-xs text-gray-800 border-r border-gray-300';
	};

	const getHorizontalRow = (child: ReactNode, index: number) => {
		return index === 0 && type === 'matrix' ? (
			<th className="px-3 py-3 text-xs text-gray-800 border-b border-gray-300">
				{child}
			</th>
		) : (
			<td className="px-3 py-3 text-sm text-center text-gray-900">{child}</td>
		);
	};

	return (
		<table className="my-4">
			{headers.map((header, index) => (
				<tr
					className={index % 2 === 0 ? 'bg-gray-200' : 'bg-white'}
					key={header.id}
				>
					<th className={getHorizontalHeaderClassName(index)} key={header.id}>
						{flexRender(header.column.columnDef.header, header.getContext())}
					</th>
					{table
						.getRowModel()
						.rows.map((row) =>
							getHorizontalRow(
								flexRender(
									row.getVisibleCells()[index].column.columnDef.cell,
									row.getVisibleCells()[index].getContext()
								),
								index
							)
						)}
				</tr>
			))}
		</table>
	);
}

export default HorizontalTable;
