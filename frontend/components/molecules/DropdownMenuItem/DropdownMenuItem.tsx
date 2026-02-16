import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import IconImage from 'components/molecules/IconImage';
import React from 'react';
import { IconOrImage } from 'types/IconImage';

export interface IDropdownMenuItem {
	type?: 'primary' | 'sidebar';
	title: string;
	onClick: () => void;
	icon?: IconOrImage;
	isFirst?: boolean;
	isLast?: boolean;
}

const DropdownMenuItem: React.FC<IDropdownMenuItem> = ({
	type = 'primary',
	title,
	onClick,
	icon,
	isFirst,
	isLast,
}) => {
	const textClassName = {
		primary: 'hover:bg-gray-200 active:bg-gray-300',
		sidebar:
			'border-y border-transparent hover:border-primary hover:bg-primary-100 active:bg-primary-200',
	};

	const textColor = {
		primary: 'text-gray-700',
		sidebar: 'text-gray-600 hover:text-primary',
	};

	const iconClassName = {
		primary: 'stroke-gray-700',
		sidebar: 'stroke-gray-600 group-hover/dropdown:stroke-primary',
	};

	return (
		<Button
			className="flex w-full"
			type="tertiary"
			size="xxs"
			onClick={onClick}
		>
			<Text
				className={`
					flex grow text-sm px-3 py-2 group/dropdown
					${textClassName[type]}
					${isFirst && 'border-t-0 rounded-t'}
					${isLast && 'border-b-0 rounded-b'}
				`}
				color={textColor[type]}
			>
				{icon && (
					<IconImage
						className={`${iconClassName[type]} mr-2 w-5 h-5 flex`}
						icon={icon}
						iconSize={20}
					/>
				)}
				{title}
			</Text>
		</Button>
	);
};

export default DropdownMenuItem;
