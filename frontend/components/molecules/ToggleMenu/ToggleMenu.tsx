import Text from 'components/atoms/Text';
import ToggleButton from 'components/atoms/ToggleButton';
import IconImage from 'components/molecules/IconImage';
import targetHoverSvg from 'public/target-hover.svg';
import targetSvg from 'public/target.svg';
import React, { useState } from 'react';

export interface IToggleMenu {
	className?: string;
	id: number;
	linkId: string;
	title: string;
	value: boolean;
	onChange: (id: number, value: boolean) => void;
}

const ToggleMenu: React.FC<IToggleMenu> = ({
	className,
	id,
	linkId,
	value,
	onChange,
	title,
}) => {
	const [isHover, setIsHover] = useState(false);

	const handleMouseEnter = () => {
		if (value) {
			setIsHover(true);
		}
	};

	const handleMouseLeave = () => {
		setIsHover(false);
	};

	const handleChange = (newValue: boolean) => {
		onChange(id, newValue);
	};

	return (
		<div
			className={`flex justify-between bg-gray-100 py-2 px-3 border-b ${className}`}
		>
			<div className="flex items-center">
				<ToggleButton value={value} onChange={handleChange} />
				<Text className="text-xs ml-2" color="text-gray-700">
					<span className=" first-letter:uppercase">{title.toLowerCase()}</span>
				</Text>
			</div>
			<div
				className="flex"
				onMouseEnter={handleMouseEnter}
				onMouseLeave={handleMouseLeave}
			>
				{value ? (
					<a href={`#${linkId}`} className="flex">
						<IconImage
							icon={isHover ? targetHoverSvg : targetSvg}
							iconSize={12}
						/>
					</a>
				) : (
					<IconImage icon={targetSvg} iconSize={12} />
				)}
			</div>
		</div>
	);
};

export default ToggleMenu;
