import React from 'react';
import { Table } from '@tanstack/react-table';
import SquareMatrixTable from 'components/atoms/SquareMatrixTable';
import VerticalTable from 'components/atoms/VerticalTable';
import HorizontalTable from 'components/atoms/HorizontalTable';

export interface ISimpleTable<T> {
	table: Table<T>;
	type?:
		| 'vertical'
		| 'horizontal'
		| 'square-matrix'
		| 'matrix-vertical'
		| 'matrix-horizontal';
}

function SimpleTable<T>({ table, type = 'vertical' }: ISimpleTable<T>) {
	return type === 'square-matrix' ? (
		<SquareMatrixTable table={table} />
	) : type === 'vertical' || type === 'matrix-vertical' ? (
		<VerticalTable
			table={table}
			type={type === 'vertical' ? 'default' : 'matrix'}
		/>
	) : (
		<HorizontalTable
			table={table}
			type={type === 'horizontal' ? 'default' : 'matrix'}
		/>
	);
}

export default SimpleTable;
