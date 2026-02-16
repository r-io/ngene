import React from 'react';

export interface IText {
	type?: 'default' | 'semibold' | 'bold';
	color?: string;
	children: string | React.ReactNode;
	className?: string;
	id?: string;
	display?: 'block' | 'flex';
}

const Text: React.FC<IText> = ({
	type = 'default',
	color = 'text-secondary',
	children,
	className = '',
	id,
	display = 'flex',
}) => {
	const textStyles = {
		default: `font-inter font-normal tracking-normal ${color}`,
		semibold: `font-inter font-semibold tracking-normal ${color}`,
		bold: `font-inter font-bold tracking-normal ${color}`,
	};

	return (
		<p className={`${display} ${textStyles[type]} ${className}`} id={id}>
			{children}
		</p>
	);
};

export default Text;
