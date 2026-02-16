import React from 'react';
import CodeSandboxSvg from 'public/codesandbox.svg';
import Text from 'components/atoms/Text';

export interface DesignMatrixCardProps {
	description: string;
	status: string;
	handleCardClick: (cardId: string) => void;
	activeCard: string | null;
	id: string;
}

const DesignMatrixCard: React.FC<DesignMatrixCardProps> = ({
	description,
	status,
	handleCardClick,
	activeCard,
	id,
}) => {
	const CHARACTERS_TO_TRUNCATE = 60;
	const truncateDescription = description.substring(0, CHARACTERS_TO_TRUNCATE);
	const dividerStyle = status === 'loading' ? 'bg-red-500' : 'bg-blue';
	const textColour = status === 'loading' ? 'text-red-500' : 'text-blue';
	const borderColour =
		status === 'loading' ? 'border-[#F9B7B5] border-2' : 'border-blue border-2';

	const handleOnClick = (
		e: React.MouseEvent<HTMLButtonElement, MouseEvent>
	) => {
		const target = e.target as HTMLButtonElement;
		handleCardClick(target.id);
	};

	return (
		<button
			className={`w-48 h-32 shadow-md border flex flex-col items-center gap-3 pt-4 rounded-lg z-50 ${
				activeCard === id && borderColour
			}`}
			type="button"
			id={id}
			onClick={handleOnClick}
		>
			<CodeSandboxSvg
				height={42}
				width={42}
				stroke={status === 'loading' ? 'red' : '#4BC6DE'}
				stroke-width={'2'}
				id={id}
			/>
			<div id={id} className={`w-14 h-1 rounded-lg ${dividerStyle}`} />
			<Text
				type="default"
				color={textColour}
				className="text-[10px] text-center px-4"
				id={id}
			>
				{description.length > CHARACTERS_TO_TRUNCATE
					? `${truncateDescription}...`
					: truncateDescription}
			</Text>
		</button>
	);
};

export default DesignMatrixCard;
