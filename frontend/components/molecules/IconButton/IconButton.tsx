import Button from 'components/atoms/Button';
import IconImage from 'components/molecules/IconImage';
import { IconOrImage } from 'types/IconImage';
import React from 'react';

export interface IIconButton {
	className?: string;
	icon: IconOrImage;
	iconClass?: string;
	iconSize?: number;
	position?: 'relative' | 'absolute';
	type?: 'primary' | 'secondary' | 'tertiary';
	onClick: () => void;
}

const IconButton: React.FC<IIconButton> = ({
	className = '',
	icon,
	iconClass = '',
	iconSize = 25,
	position = 'relative',
	type = 'tertiary',
	onClick,
}) => {
	return (
		<Button
			onClick={onClick}
			className={`mx-1 ${className}`}
			position={position}
			type={type}
			size={'xxs'}
		>
			<IconImage className={`${iconClass}`} icon={icon} iconSize={iconSize} />
		</Button>
	);
};

export default IconButton;
