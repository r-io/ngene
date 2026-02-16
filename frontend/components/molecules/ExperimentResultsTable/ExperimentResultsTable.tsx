import {
	createColumnHelper,
	getCoreRowModel,
	useReactTable,
} from '@tanstack/react-table';

import React from 'react';
import SimpleTable from 'components/molecules/SimpleTable';

export interface IExperimentResultsTable {
	data: Record<string, string | null>[] | null;
}

const ExperimentResultsTable: React.FC<IExperimentResultsTable> = ({
	data,
}) => {
	const columnHelper = createColumnHelper<Record<string, string | null>>();

	const columns = Object.keys(data ? data[0] : []).map((key) => {
		return columnHelper.accessor((row) => row[key], {
			header: key,
		});
	});

	const table = useReactTable({
		data: data || [],
		columns,
		getCoreRowModel: getCoreRowModel(),
	});

	if (!data) {
		return null;
	}

	return <SimpleTable table={table} />;
};

export default ExperimentResultsTable;
