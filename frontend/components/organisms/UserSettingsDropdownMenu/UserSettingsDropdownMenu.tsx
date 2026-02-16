import Text from 'components/atoms/Text';
import DropdownMenuItem from 'components/molecules/DropdownMenuItem';
import React from 'react';

export interface IUserSettingsDropdownMenu {
	name?: string;
	email?: string;
	onClickMyAccount: () => void;
	onClickSignOut: () => void;
}

const UserSettingsDropdownMenu: React.FC<IUserSettingsDropdownMenu> = ({
	name = '',
	email = '',
	onClickMyAccount,
	onClickSignOut,
}) => {
	return (
		<div className="absolute z-10 bg-white rounded top-8 right-2 min-w-[208px] drop-shadow">
			<div className="px-3 py-2">
				<Text className="text-sm" color="text-primary" type="bold">
					{name}
				</Text>
				<Text className="text-sm" color="text-gray-700">
					{email}
				</Text>
			</div>
			<div className="py-2">
				<DropdownMenuItem title="My account" onClick={onClickMyAccount} />
			<hr />
				<DropdownMenuItem title="Sign out" onClick={onClickSignOut} />
			</div>
		</div>
	);
};

export default UserSettingsDropdownMenu;
