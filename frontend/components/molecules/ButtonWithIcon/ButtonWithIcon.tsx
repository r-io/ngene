import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import IconImage from 'components/molecules/IconImage';
import React from 'react';
import { IconOrImage } from 'types/IconImage';

type IButtonType =
	| 'primary'
	| 'secondary'
	| 'tertiary'
	| 'script'
	| 'primary-sidebar'
	| 'secondary-sidebar';

interface IButtonWithIconBase {
	className?: string;
	title: string;
	icon: IconOrImage;
	iconSize?: number;
	type?: IButtonType;
	isDisabled?: boolean;
	iconAnimation?: string;
}

interface IButtonWithIconSubmit extends IButtonWithIconBase {
	isSubmit: true;
	onClick?: () => void;
}

interface IButtonWithIconNonSubmit extends IButtonWithIconBase {
	isSubmit?: false;
	onClick: () => void;
}

export type IButtonWithIcon = IButtonWithIconSubmit | IButtonWithIconNonSubmit;

const ButtonWithIcon: React.FC<IButtonWithIcon> = ({
	className,
	title,
	icon,
	iconSize,
	iconAnimation,
	isSubmit,
	onClick,
	type = 'primary',
	isDisabled = false,
}) => {
	const getButtonClass = (buttonType: IButtonType) => {
		switch (buttonType) {
			case 'script':
				return 'flex-row-reverse bg-[#ECEDEF] hover:bg-gray-300 active:bg-gray-400 rounded-[8px] border-0';
			case 'primary-sidebar':
				return `
					flex-row-reverse border-2 rounded-full px-4 py-2 
					hover:border-primary hover:bg-primary 
					active:border-primary-700 active:bg-primary-700
				`;
			case 'secondary-sidebar':
				return 'flex-row-reverse bg-gray-200 group border-0';
			case 'secondary':
				return '';
			default:
				return 'border-0';
		}
	};

	const getButtonSize = (buttonType: IButtonType) => {
		switch (buttonType) {
			case 'primary':
			case 'secondary':
				return 'md';
			case 'tertiary':
				return 'xxs';
			default:
				return 'xs';
		}
	};

	const getButtonType = (buttonType: IButtonType) => {
		switch (buttonType) {
			case 'primary-sidebar':
				return 'custom';
			case 'script':
			case 'secondary':
				return 'secondary';
			case 'tertiary':
			case 'secondary-sidebar':
				return 'tertiary';
			default:
				return buttonType;
		}
	};

	const getIconClass = (buttonType: IButtonType) => {
		switch (buttonType) {
			case 'primary':
				return 'text-white stroke-white';
			case 'primary-sidebar':
				return 'text-white stroke-white stroke-2';
			case 'secondary':
			case 'tertiary':
				return isDisabled
					? 'text-secondary-100 stroke-secondary-100 group-hover:text-secondary-100 group-hover:stroke-secondary-100'
					: 'text-primary stroke-primary group-hover:text-primary-800 group-hover:stroke-primary-800';
			case 'script':
				return 'text-black stroke-black';
			case 'secondary-sidebar':
			default:
				return `text-gray-500 stroke-gray-500 stroke-2 
				group-hover:text-primary group-hover:stroke-primary
				group-active:text-primary group-active:stroke-primary`;
		}
	};

	const getDefaultIconSize = (buttonType: IButtonType) => {
		switch (buttonType) {
			case 'script':
				return 15;
			default:
				return 18;
		}
	};

	const getTextClass = (buttonType: IButtonType) => {
		switch (buttonType) {
			case 'primary':
			case 'secondary':
				return 'uppercase mr-1';
			case 'tertiary':
				return 'text-sm mr-1';
			default:
				return 'text-xs ml-1';
		}
	};

	const getTextType = (buttonType: IButtonType) => {
		switch (buttonType) {
			case 'primary':
			case 'secondary':
			case 'tertiary':
				return 'bold';
			default:
				return 'default';
		}
	};

	const getTextColor = (buttonType: IButtonWithIconBase['type']) => {
		switch (buttonType) {
			case 'primary':
			case 'primary-sidebar':
				return 'text-white';
			case 'secondary':
			case 'tertiary':
				return isDisabled
					? 'text-secondary-100 group-hover:text-secondary-100 group-hover:text-secondary-100'
					: 'text-primary group-hover:text-primary-800 group-hover:stroke-primary-800';
			case 'script':
				return 'text-black';
			case 'secondary-sidebar':
			default:
				return 'text-gray-500 group-hover:text-primary group-active:text-primary';
		}
	};

	const buttonClass = getButtonClass(type);
	const buttonSize = getButtonSize(type);
	const buttonType = getButtonType(type);

	const iconClass = getIconClass(type);
	const defaultIconSize = getDefaultIconSize(type);

	const textClass = getTextClass(type);
	const textType = getTextType(type);
	const textColor = getTextColor(type);

	return (
		<Button
			className={`group ${buttonClass} ${className} `}
			onClick={onClick}
			isSubmit={isSubmit}
			size={buttonSize}
			type={buttonType}
			isDisabled={isDisabled}
		>
			{title.length > 0 && (
				<Text className={textClass} type={textType} color={textColor}>
					{title}
				</Text>
			)}
			<IconImage
				icon={icon}
				className={`${iconClass} ${iconAnimation}`}
				iconSize={iconSize || defaultIconSize}
			/>
		</Button>
	);
};

export default ButtonWithIcon;
