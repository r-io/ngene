import React, { useEffect, useState } from 'react';

export interface IHeading {
	type: 'h1' | 'h2' | 'h3' | 'h4' | 'h5';
	colour?:
		| 'primary'
		| 'secondary'
		| 'tertiary'
		| 'text-gray-900'
		| 'text-white'
		| 'text-black';
	className?: string;
	isCentered?: boolean;
	children?: React.ReactNode;
	fontFamily?: 'font-inter' | 'font-alwyn';
	fontWeight?: 'font-semibold' | 'font-bold' | 'font-medium';
}

const elements = {
	h1: 'h1',
	h2: 'h2',
	h3: 'h3',
	h4: 'h4',
	h5: 'h5',
};

const Heading: React.FC<IHeading> = ({
	type = 'h1',
	children,
	className = '',
	isCentered = false,
	colour = 'text-secondary',
	fontFamily = 'font-alwyn',
	fontWeight = 'font-semibold',
	...props
}) => {
	const [style, setStyle] = useState<string>('');

	useEffect(() => {
		const textStyle = {
			h1: `${fontFamily} text-[32px] leading-[40px] ${fontWeight} tracking-[-1px] ${
				colour === 'primary' ? 'text-primary-500' : colour
			}`,
			h2: `font-alwyn text-[24px] leading-[30px] font-semibold tracking-[-1px] ${
				colour === 'primary' ? 'text-primary-500' : colour
			}`,
			h3: `font-inter text-[16px] leading-[24px] font-bold ${
				colour === 'primary' ? 'text-primary-500' : colour
			}`,
			h4: `font-inter text-[18px] leading-[26px] font-semibold tracking-wide ${
				colour === 'primary' ? 'text-primary-500' : colour
			}`,
			h5: 'block text-sm font-bold tracking-normal font-inter text-[#111928]',
		};

		setStyle(`${textStyle[type]}`);
	}, [type, colour, fontFamily, fontWeight]);

	return React.createElement(
		elements[type],
		{
			className: `${style} ${className} ${isCentered ? 'text-center' : ''}`,
			...props,
		},
		children
	);
};

export default Heading;
