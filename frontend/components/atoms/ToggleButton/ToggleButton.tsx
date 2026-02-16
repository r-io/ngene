import React from 'react';

export interface IToggleButton {
	className?: string;
	value: boolean;
	onChange: (value: boolean, id?: number | string) => void;
}

const ToggleButton: React.FC<IToggleButton> = ({
	className = '',
	value = false,
	onChange,
}) => {
	const backgroundColor = value
		? 'bg-primary border-transparent'
		: 'bg-gray-300 border-transparent';
	const translateDot = value ? 'translate-x-4' : 'translate-x-1';

	const handleChange = () => {
		onChange(!value);
	};

	return (
		<button
			onClick={handleChange}
			type="button"
			className={`
					${backgroundColor} ${className} relative inline-flex flex-shrink-0 
					h-[20px] w-[36px] border-2 rounded-full cursor-pointer transition-colors 
					ease-in-out duration-200
				`}
		>
			<span
				className={`
						${translateDot} bg-white pointer-events-none inline-block 
						h-3 w-3 rounded-full shadow transform ring-0 
						transition ease-in-out duration-200 absolute top-[2px]
					`}
			/>
		</button>
	);
};

export default ToggleButton;
