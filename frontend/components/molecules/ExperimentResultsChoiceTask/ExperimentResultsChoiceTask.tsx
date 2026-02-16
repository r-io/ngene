import { DragDropContext, Draggable, DropResult } from '@hello-pangea/dnd';
import { EllipsisHorizontalIcon } from '@heroicons/react/24/solid';
import TaskCell from 'components/molecules/TaskCell';
import dynamic from 'next/dynamic';
import React, { useEffect, useState } from 'react';
import { IChoiceTaskCell, IChoiceTaskData } from 'types/ExperimentResults';

export interface ExperimentResultsChoiceTaskProps {
	data: IChoiceTaskData;
	activeCell: IChoiceTaskCell | null;
	index: number;
	onCellClick: (object: IChoiceTaskCell, isDoubleClick: boolean) => void;
	onDrag: (id: number, source: number, destination: number) => void;
}

const Droppable = dynamic(
	() => import('@hello-pangea/dnd').then((res) => res.Droppable),
	{ ssr: false }
);

const ExperimentResultsChoiceTask: React.FC<
	ExperimentResultsChoiceTaskProps
> = ({ data, activeCell, index, onCellClick, onDrag }) => {
	const [dndReady, setDndReady] = useState(false);
	useEffect(() => {
		if (typeof window !== 'undefined') {
			setDndReady(true);
		}
	}, []);

	const handleDrag = (result: DropResult) => {
		if (
			result.destination &&
			result.source.index !== result.destination.index
		) {
			onDrag(data.id, result.source.index, result.destination?.index);
		}
	};

	return (
		<Draggable key={data.id} draggableId={data.id.toString()} index={index}>
			{(provided) => (
				<div
					className="w-[290px] self-baseline px-1 bg-white"
					ref={provided.innerRef}
					{...provided.draggableProps}
					style={provided.draggableProps.style}
				>
					<div className="flex justify-center">
						<div className="flex flex-row" {...provided.dragHandleProps}>
							<EllipsisHorizontalIcon className="h-5 w-5 text-gray-300 mb-[-8px]" />
						</div>
					</div>
					<div>
						<DragDropContext onDragEnd={handleDrag}>
							{dndReady && (
								<Droppable droppableId={`drag-${data.id.toString()}`}>
									{(provided) => (
										<div {...provided.droppableProps} ref={provided.innerRef}>
											{data?.tasks.map(
												(
													attribute: {
														id: string;
														attributeLabel: string;
														description: string;
														value: string;
														valueOriginal: string;
														emptyCell?: boolean;
														header?: boolean;
													},
													index
												) => {
													return (
														<TaskCell
															key={`${index}-${attribute.description}`}
															description={attribute.description}
															value={attribute.value}
															valueOriginal={attribute.valueOriginal}
															activeCell={activeCell}
															attributeLabel={attribute.attributeLabel}
															emptyCell={attribute.emptyCell}
															header={attribute.header}
															handleCellClick={onCellClick}
															id={attribute.id}
															index={index}
														/>
													);
												}
											)}
										</div>
									)}
								</Droppable>
							)}
						</DragDropContext>
					</div>
				</div>
			)}
		</Draggable>
	);
};

export default ExperimentResultsChoiceTask;
