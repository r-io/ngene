import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import React from 'react';

interface IAccountTypeCard {
	type: string;
	description: string;
	buttonType?: 'primary' | 'secondary' | 'tertiary';
	buttonText?: string;
	buttonIcon?: 'default' | 'next' | 'previous';
	onButtonClick?: () => void;
}

const AccountTypeCard: React.FC<IAccountTypeCard> = ({
	type,
	description,
	buttonType = 'primary',
	buttonText,
	buttonIcon,
	onButtonClick,
}) => {
	return (
		<div className="flex bg-white grow shadow-lg rounded p-8 justify-between items-center max-w-[830px] mb-8">
			<h1 className="min-w-[80px]">{type}</h1>
			<Text type="default" className="px-4 mx-4 border-l-2 flex-grow">
				{description}
			</Text>

			<Button
				navigate={buttonIcon}
				type={buttonType}
				className="min-w-[125px]"
				onClick={onButtonClick}
			>
				{buttonText}
			</Button>
		</div>
	);
};

export default AccountTypeCard;
