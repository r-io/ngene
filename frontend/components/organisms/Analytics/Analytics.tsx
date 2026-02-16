import 'svgmap/dist/svgMap.min.css';

import { RangeKeyDict } from '@umakantp/react-date-range';
import CalendarDateRange from 'components/atoms/CalendarDateRange';
import { CalendarRange } from 'components/atoms/CalendarDateRange/CalendarDateRange';
import Text from 'components/atoms/Text';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useGetCpuAnalyticsQuery } from 'redux/api/cpuAnalyticAPI';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

const Analytics: React.FC = () => {
	const [selection, setSelection] = useState<CalendarRange>({
		startDate: new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000),
		endDate: new Date(),
		key: 'selection',
	});

	const [chartOptions, setChartOptions] = useState<ApexCharts.ApexOptions>({
		chart: {
			id: 'basic-bar',
			toolbar: {
				show: false,
			},
		},
		fill: {
			colors: ['#3e52e0'],
		},
		dataLabels: {
			enabled: false,
		},
		xaxis: {
			categories: [],
		},
		grid: {
			xaxis: {
				lines: {
					show: false,
				},
			},
			yaxis: {
				lines: {
					show: false,
				},
			},
		},
	});
	const [hoursSeries, setHoursSeries] = useState<
		ApexAxisChartSeries | ApexNonAxisChartSeries
	>([]);
	const [countSeries, setCountSeries] = useState<
		ApexAxisChartSeries | ApexNonAxisChartSeries
	>([]);

	const formatDate = (date: Date) => {
		const year = date.getFullYear();
		const month = String(date.getMonth() + 1).padStart(2, '0');
		const day = String(date.getDate()).padStart(2, '0');
		const formattedDate = `${year}-${month}-${day}`;
		return formattedDate;
	};

	const { data: cpuAnalytics } = useGetCpuAnalyticsQuery({
		startDate: formatDate(selection.startDate),
		endDate: formatDate(selection.endDate),
	});

	useEffect(() => {
		if (cpuAnalytics) {
			const categories = cpuAnalytics.map((cpuAnalytic) => cpuAnalytic.date);
			setChartOptions({
				...chartOptions,
				xaxis: {
					categories,
				},
			});
			const seriesHours: number[] = cpuAnalytics.map((cpuAnalytic) =>
				Number(cpuAnalytic.total_hours.toFixed(2))
			);
			setHoursSeries([
				{
					name: 'total hours',
					data: seriesHours,
				},
			]);
			const seriesCount: number[] = cpuAnalytics.map(
				(cpuAnalytic) => cpuAnalytic.count
			);
			setCountSeries([
				{
					name: 'count',
					data: seriesCount,
				},
			]);
		}
		// eslint-disable-next-line
	}, [cpuAnalytics]);

	const [mapLoaded, setMapLoaded] = useState(false);
	useEffect(() => {
		if (mapLoaded) return;
		// @ts-ignore
		const svgMap = require('svgmap');
		new svgMap({
			targetElementID: 'svgMap',
			data: {
				data: {
					gdp: {
						name: 'GDP per capita',
						format: '{0} USD',
						thousandSeparator: ',',
						thresholdMax: 50000,
						thresholdMin: 1000,
					},
					change: {
						name: 'Change to year before',
						format: '{0} %',
					},
				},
				applyData: 'change',
				values: {
					AF: { gdp: 587, change: 4.73 },
					AL: { gdp: 4583, change: 11.09 },
					DZ: { gdp: 1000, change: 3.01 },
					// ...
				},
			},
		});
		setMapLoaded(true);
	}, []);

	return (
		<div className="w-full mb-8 grow">
			<div className="ml-8 mb-2">
				<CalendarDateRange
					selectionRange={selection}
					handleSelect={(ranges: RangeKeyDict) => {
						setSelection(ranges.selection as CalendarRange);
					}}
				/>
			</div>
			<section className="h-full px-8 ">
				<div className="flex flex-col space-y-4">
					<section className="border bg-white border-gray-400">
						<Text className="ml-4 mt-2" color="text-black">
							Total CPU Hours
						</Text>
						<Chart
							options={chartOptions}
							series={hoursSeries}
							type="bar"
							height={300}
						/>
					</section>
					<section className="border bg-white border-gray-400">
						<Text className="ml-4 mt-2" color="text-black">
							Resources Count
						</Text>
						<Chart
							options={chartOptions}
							series={countSeries}
							type="bar"
							height={300}
						/>
					</section>
				</div>
				<div className="flex space-x-4 mt-2">
					<section className="flex flex-col border bg-white border-gray-400 w-1/2">
						<Text className="ml-4 mt-2" color="text-black">
							Active licences by country
						</Text>
						<div id="svgMap" className="w-full"></div>
					</section>
					<section className="flex flex-col border bg-white border-gray-400 w-1/2">
						<Text className="ml-4 mt-2" color="text-black">
							Something else
						</Text>
					</section>
				</div>
			</section>
		</div>
	);
};

export default Analytics;
