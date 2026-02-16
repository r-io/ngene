import Text from 'components/atoms/Text';
import React from 'react';

interface IButtonTag {
	className?: string;
	id: number;
	value: boolean;
	title: string;
	onChange: (id: number) => void;
}

const ButtonTag: React.FC<IButtonTag> = ({
	className,
	id,
	value,
	title,
	onChange,
}) => {
	const buttonClass = value ? 'bg-primary text-white' : 'bg-gray-300';
	const textColor = value ? 'text-white' : 'text-gray-500';

	const handleClick = () => {
		onChange(id);
	};

	return (
		<span
			className={`flex grow rounded m-1 px-2 py-1 text-xs justify-center ${buttonClass} ${className}`}
			role="button"
			tabIndex={id}
			onClick={handleClick}
		>
			<Text color={textColor}>{title}</Text>
		</span>
	);
};

export default ButtonTag;
