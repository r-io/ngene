import { Draggable } from '@hello-pangea/dnd';
import { EllipsisVerticalIcon } from '@heroicons/react/24/solid';
import Text from 'components/atoms/Text';
import React from 'react';
import { IChoiceTaskCell } from 'types/ExperimentResults';

export interface TaskCellProps {
	className?: string;
	description: string;
	value: string;
	valueOriginal: string;
	handleCellClick: (object: IChoiceTaskCell, isDoubleClick: boolean) => void;
	id: string;
	index: number;
	activeCell: IChoiceTaskCell | null;
	attributeLabel: string;
	emptyCell?: boolean;
	header?: boolean;
}

const TaskCell: React.FC<TaskCellProps> = ({
	className = '',
	description,
	value,
	valueOriginal,
	handleCellClick,
	id,
	index,
	activeCell,
	attributeLabel,
	emptyCell,
	header,
}) => {
	const handleOnClick = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
		const target = e.target as HTMLDivElement;

		const taskCell = {
			id: target.id,
			attributeLabel,
			value,
			valueOriginal,
			description,
			emptyCell,
			header,
		};

		handleCellClick(taskCell, e.detail > 1);
	};

	return (
		<Draggable key={id} draggableId={id} index={index}>
			{(provided) => (
				<div
					ref={provided.innerRef}
					{...provided.draggableProps}
					style={provided.draggableProps.style}
					className={`h-[70px] flex z-50 items-center justify-between w-full my-1 cursor-pointer ${className} ${
						header ? 'bg-secondary-400' : 'bg-[#F9FAFB]'
					} ${activeCell?.id === id && 'border-blue border-2'}`}
					onClick={(e) => handleOnClick(e)}
					id={id}
					role="button"
				>
					<EllipsisVerticalIcon className={'h-5 w-5 invisible'} />
					<div className="flex flex-col items-center">
						{!header && (
							<Text
								type="bold"
								color="text-gray-800"
								className="text-xs my-1"
								id={id}
							>
								{emptyCell ? '' : description}
							</Text>
						)}
						<Text
							type="bold"
							color={header ? 'text-white' : 'text-gray-800'}
							className={`text-xl tracking-wider ${header && 'uppercase'}`}
							id={id}
						>
							{emptyCell ? '' : header ? description : value}
						</Text>
					</div>
					<div className="flex" {...provided.dragHandleProps}>
						<EllipsisVerticalIcon
							className={`h-5 w-5 ${header ? 'text-white' : 'text-gray-300'}`}
						/>
					</div>
				</div>
			)}
		</Draggable>
	);
};

export default TaskCell;
