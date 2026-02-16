import Image, { StaticImageData } from 'next/image';
import React from 'react';
import { IconOrImage } from 'types/IconImage';

interface IIconImage {
	className?: string;
	icon: IconOrImage;
	iconSize?: number;
}

const IconImage: React.FC<IIconImage> = ({
	className,
	icon,
	iconSize = 25,
}) => {
	const isImage = Boolean((icon as StaticImageData).src);

	return isImage ? (
		<Image
			className={className}
			src={icon as StaticImageData}
			alt=""
			width={iconSize}
			height={iconSize}
		/>
	) : (
		React.createElement(
			icon as React.ComponentType<React.ComponentProps<'svg'>>,
			{
				className,
				width: iconSize,
				stroke: 'white',
			}
		)
	);
};

export default IconImage;
