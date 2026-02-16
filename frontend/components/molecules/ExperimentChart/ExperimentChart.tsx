import {
	ChartDataset,
	Chart as ChartJS,
	ChartOptions,
	LineElement,
	LinearScale,
	Plugin,
	PointElement,
	PointProps,
	Tooltip,
} from 'chart.js';
import React, { useEffect, useState } from 'react';

import { IExperimentResult } from 'types/ExperimentResults';
import { Line } from 'react-chartjs-2';

ChartJS.register(LinearScale, PointElement, LineElement, Tooltip);

interface IExperimentChart {
	className?: string;
	experimentResults: IExperimentResult[];
	onChangeIndex: (index: number) => void;
	onClickIndex: (index: number) => void;
}

const ExperimentChart: React.FC<IExperimentChart> = ({
	className,
	experimentResults,
	onChangeIndex,
	onClickIndex,
}) => {
	const [data, setData] = useState<ChartDataset<'line', PointProps[]>[]>([]);

	const options: ChartOptions<'line'> = {
		scales: {
			xAxis: {
				type: 'linear',
				grid: {
					drawBorder: false,
					lineWidth: 0,
				},
				ticks: {
					display: false,
				},
				title: {
					display: true,
					text: 'Design Evaluation',
					padding: {
						top: 30,
					},
					font: {
						size: 14,
						family: 'inter',
					},
				},
			},
			yAxis: {
				suggestedMin: 0,
				grid: {
					drawBorder: false,
				},
				ticks: {
					display: false,
				},
				title: {
					display: true,
					text: 'Performance',
					padding: {
						bottom: 50,
					},
					font: {
						size: 14,
						family: 'inter',
					},
				},
			},
		},
		plugins: {
			tooltip: {
				mode: 'index',
				intersect: false,
				backgroundColor: 'white',
				titleColor: 'black',
				borderColor: '#D1D5DB',
				borderWidth: 1,
				bodyColor: 'black',
				bodyFont: {
					size: 12,
				},
				caretSize: 0,
				caretPadding: 10,
				usePointStyle: true,
				displayColors: false,
				callbacks: {
					title: (ctx) => {
						onChangeIndex(ctx[0].dataIndex);
						const date = new Date(
							experimentResults[ctx[0].dataIndex].createdAt
						);
						return `Time: ${date.toTimeString().split(' ')[0]}`;
					},
					label: (ctx) => [
						`Design Evaluation: ${ctx.parsed.x}`,
						`Performance: ${ctx.parsed.y}`,
					],
				},
			},
		},
		onClick: (e, elements) => {
			if (elements.length) {
				const index = elements[0].index;
				onClickIndex(index);
			}
		},
	};

	const plugin: Plugin = {
		id: 'tooltipLine',
		beforeTooltipDraw: (chart) => {
			if (chart.tooltip?.opacity === 1) {
				const { ctx } = chart;
				const pointX = chart.tooltip.caretX;
				const topY = chart.scales.yAxis.top;
				const bottomY = chart.scales.yAxis.bottom;

				ctx.save();
				ctx.beginPath();
				ctx.moveTo(pointX, topY);
				ctx.lineTo(pointX, bottomY);
				ctx.lineWidth = 1;
				ctx.strokeStyle = '#4BC6DE';
				ctx.setLineDash([2, 2]);
				ctx.stroke();
				ctx.restore();
			}
		},
		afterDraw: (chart) => {
			if (
				chart.tooltip &&
				!chart.tooltip.getActiveElements().length &&
				chart.tooltip.dataPoints
			) {
				chart.tooltip.setActiveElements(
					[
						{
							datasetIndex: 0,
							index: chart.tooltip.dataPoints
								? chart.tooltip.dataPoints[0].dataIndex
								: experimentResults.length - 1,
						},
					],
					{
						x: 0,
						y: 0,
					}
				);
				chart.update();
			}
		},
	};

	useEffect(() => {
		setData([
			{
				backgroundColor: '#E8E8E8',
				borderColor: '#4BC6DE',
				borderWidth: 5,
				pointRadius: 5,
				pointBorderWidth: 3,
				data: experimentResults.map((result) => ({
					x: result.evaluation,
					y: result.efficiency,
				})),
			},
		]);
	}, [experimentResults]);

	return (
		<Line
			className={className}
			height={80}
			options={options}
			data={{
				datasets: data,
			}}
			plugins={[plugin]}
		/>
	);
};

export default ExperimentChart;
