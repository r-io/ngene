import {
	CheckIcon,
	PlusIcon,
	UserMinusIcon,
} from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Divider from 'components/atoms/Divider';
import Heading from 'components/atoms/Heading';
import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import IconImage from 'components/molecules/IconImage';
import React, { useEffect, useState } from 'react';
import { useGetUserMutation } from 'redux/api/authAPI';
import {
	useGetMemberMutation,
	useInviteUserMutation,
	useRemoveUserMutation,
} from 'redux/api/userLicenseAPI';
import { useAppDispatch, useAppSelector, useDebounce } from 'redux/hooks';
import { loadUser } from 'redux/slices/userSlice';
import { IAdminLicenseRow } from '../AdminLicenseTable/AdminLicenseTable';

interface IEditLicenseDialog {
	currentUser: IAdminLicenseRow;
	onRefetch: () => void;
	onUpgradeClick: () => void;
	isUserLicenseMember: boolean;
}

const EditLicenseDialog: React.FC<IEditLicenseDialog> = ({
	currentUser,
	onRefetch,
	onUpgradeClick,
	isUserLicenseMember,
}) => {
	const activeUser = useAppSelector((state) => state.user);
	const dispatch = useAppDispatch();
	const [getUser, { data: userData, isSuccess: userIsSuccess }] =
		useGetUserMutation();

	useEffect(() => {
		if (userIsSuccess && userData) {
			dispatch(loadUser(userData));
		}
	}, [userIsSuccess, userData]);

	const [user, setUser] = useState<IAdminLicenseRow | null>(currentUser);
	const [isInputDisabled, setIsInputDisabled] = useState(true);
	const [email, setEmail] = useState('');
	const [firstName, setFirstName] = useState('');
	const [lastName, setLastName] = useState('');
	const [isSubmitButtonDisabled, setIsSubmitButtonDisabled] = useState(false);
	const [isInvitingUser, setIsInvitingUser] = useState(false);
	const [isUserRemoved, setIsUserRemoved] = useState(false);
	const [isUserInvited, setIsUserInvited] = useState(false);
	const [isLicenseAssignedToUser, setIsLicenseAssignedToUser] = useState(false);
	const [getMember, { isSuccess: getMemberIsSuccess, data: getMemberData }] =
		useGetMemberMutation();
	const [inviteUser, { isSuccess: inviteUserIsSuccess, data: inviteUserData }] =
		useInviteUserMutation();
	const [removeUser, { isSuccess: removeUserIsSuccess, data: removeUserData }] =
		useRemoveUserMutation();

	const handleSubmit = async () => {
		setIsUserRemoved(false); //TODO perhaps prevent user to assign if expired?
		setIsUserInvited(false);
		if (user?.id) {
			setIsInvitingUser(true);
			await removeUser({
				id: user.id,
				licenseId: user.licenseId,
			});
		}
		await inviteUser({
			firstName,
			lastName,
			email,
			username: email,
			isCreatedByAdmin: true,
			userLicenseId: currentUser.licenseId,
		});
	};

	const handleRemoveUser = () => {
		if (!user?.id) return;
		setIsInvitingUser(false);
		removeUser({
			id: user.id,
			licenseId: user.licenseId,
		});
	};

	useEffect(() => {
		if (currentUser) {
			setEmail(currentUser.email || '');
			setFirstName(currentUser.firstName || '');
			setLastName(currentUser.lastName || '');
		}
	}, [currentUser]);

	const transformPeriod = (value: string) => {
		let string = '';
		switch (value) {
			case 'WEEKLY_1':
				string = '1 week license';
				break;
			case 'WEEKLY_2':
				string = '2 week license';
				break;
			case 'MONTHLY_1':
				string = '1 month licence';
				break;
			case 'MONTHLY_2':
				string = '2 month licence';
				break;
			case 'MONTHLY_3':
				string = '3 month licence';
				break;
			case 'MONTHLY_6':
				string = '6 month licence';
				break;
			case 'YEARLY_1':
				string = '1 year licence';
				break;
			case 'YEARLY_3':
				string = '3 year licence';
				break;
			default:
				break;
		}
		return string;
	};

	const formatDate = (dateString?: string) => {
		if (!dateString) return '';
		const date = new Date(dateString).toLocaleDateString('en-AU', {
			day: '2-digit',
			month: 'short',
			year: 'numeric',
		});
		return date;
	};

	const debouncedEmail = useDebounce(email);

	useEffect(() => {
		if (debouncedEmail.length > 2) {
			validateEmail(debouncedEmail);
		}
	}, [debouncedEmail]);

	const validateEmail = (value: string) => {
		setEmail(value);
		if (!value.length) {
			resetUser();
			return;
		}
		getMember(value);
	};

	const resetUser = () => {
		setFirstName('');
		setLastName('');
		setIsInputDisabled(false);
		setIsSubmitButtonDisabled(false);
	};

	useEffect(() => {
		if (getMemberIsSuccess) {
			if (getMemberData) {
				setFirstName(getMemberData.firstName);
				setLastName(getMemberData.lastName);
				setIsInputDisabled(true);
				setIsSubmitButtonDisabled(false);
			} else {
				resetUser();
			}
		}
	}, [getMemberIsSuccess, getMemberData, currentUser.licenseId]);

	useEffect(() => {
		if (inviteUserData && inviteUserIsSuccess) {
			getUser();
			setIsUserInvited(true);
			setUser(inviteUserData);
			if (email === user?.email) {
				setIsLicenseAssignedToUser(true);
			}
			onRefetch();
		}
	}, [inviteUserData, inviteUserIsSuccess]);

	useEffect(() => {
		if (removeUserData && removeUserIsSuccess) {
			getUser();
			setIsUserInvited(false);
			setIsLicenseAssignedToUser(false);
			setIsUserRemoved(true);
			if (!isInvitingUser) {
				setEmail('');
				setFirstName('');
				setLastName('');
				setUser(null);
			}
			onRefetch();
		}
	}, [removeUserData, removeUserIsSuccess]);

	const assignLicenseToUser = async () => {
		const name = activeUser.firstName as string;
		const lastName = activeUser.lastName as string;
		const email = activeUser.email as string;

		setFirstName(name);
		setEmail(email);
		setLastName(lastName);
		setIsInputDisabled(true);
		setIsSubmitButtonDisabled(false);
		setIsUserRemoved(false);
		await inviteUser({
			firstName: name,
			lastName: lastName,
			email,
			username: email,
			isCreatedByAdmin: false,
			userLicenseId: currentUser.licenseId,
		});
		setIsLicenseAssignedToUser(true);
	};

	const formatLicence=(type:string)=>{
		if(type === 'Basic'){
			return 'Trial';
		}
		return type;
	}

	return (
		<section className="relative p-2">
			<Heading type="h3" colour="text-black" className="text-center">
				Edit Licence
			</Heading>
			<Divider className="my-4 border-t-2 border-primary" />
			<Text
				className="text-left font-inter font-thin tracking-normal !text-xl uppercase my-4"
				color="text-gray-900"
			>
				Licence Details
			</Text>
			<>
				<div className="grid grid-cols-2 gap-4">
					<Input
						type="text"
						className="grow"
						value={`${formatLicence(currentUser.account_license.license)} - ${transformPeriod(
							currentUser.account_license.period
						)}`}
						label="Type"
						id="license-type-input"
						isDisabled
					/>
					<Input
						type="text"
						className="grow"
						value={currentUser.license_number}
						label="Licence #"
						id="license-number-input"
						isDisabled
					/>
					<Input
						type="text"
						className={`grow ${
							new Date(currentUser.expiry_date) > new Date()
								? 'text-red'
								: 'text-blue'
						}`}
						value={formatDate(currentUser.expiry_date)}
						label="Expires"
						id="expiry-date-input"
						isDisabled
						isInvalid={new Date(currentUser.expiry_date) < new Date()}
					/>
				</div>
				{ currentUser.account_license.account!=='Classroom' &&
					<ButtonWithIcon
						className="mt-4 ml-auto"
						icon={PlusIcon}
						title="Upgrade / Change"
						onClick={onUpgradeClick}
					/>
				}
			</>
			<Divider className="my-6 border-2" />
			<div className="flex items-center justify-between">
				<Text
					className="text-left font-inter font-thin tracking-normal !text-xl uppercase my-4"
					color="text-gray-900"
				>
					Assign to
				</Text>
				{!isUserLicenseMember && (
					<Button onClick={assignLicenseToUser} type="tertiary">
						Assign to me
					</Button>
				)}
			</div>
			<div className="grid items-end grid-cols-2 gap-4">
				<div className="flex flex-col col-span-2">
					<Input
						type="email"
						className="grow"
						label="Email Address"
						id="email-input"
						value={email}
						onChange={setEmail}
					/>
				</div>
				<Input
					type="text"
					className="row-start-2 grow"
					value={firstName}
					onChange={setFirstName}
					label="First Name"
					isDisabled={isInputDisabled}
					id="first-name-input"
				/>
				<Input
					type="text"
					className="row-start-2 grow"
					onChange={setLastName}
					isDisabled={isInputDisabled}
					value={lastName}
					label="Last Name"
					id="last-name-input"
				/>
			</div>
			<div className="flex items-start justify-between mt-8">
				<div className="flex flex-col">
					<ButtonWithIcon
						type={!user?.id ? 'primary' : 'secondary'}
						onClick={handleRemoveUser}
						icon={UserMinusIcon}
						title="Remove User"
						isDisabled={!user?.id}
					/>
					{isUserRemoved && !isInvitingUser && (
						<div className="flex gap-1 mt-2">
							<IconImage
								icon={CheckIcon}
								iconSize={18}
								className="stroke-[3] stroke-blue"
							/>
							<Text color="text-blue">User access removed</Text>
						</div>
					)}
				</div>
				<div className="flex flex-col">
					<Button
						className="font-bold tracking-normal uppercase font-inter"
						onClick={handleSubmit}
						isDisabled={
							isSubmitButtonDisabled ||
							!email.length ||
							!firstName.length ||
							!lastName.length ||
							isUserInvited ||
							(isUserInvited && isLicenseAssignedToUser)
						}
					>
						Apply change
					</Button>
					{isUserInvited && !isLicenseAssignedToUser && (
						<div className="flex gap-1 mt-2">
							<IconImage
								icon={CheckIcon}
								iconSize={18}
								className="stroke-[3] stroke-blue"
							/>
							<Text color="text-blue">New invite sent</Text>
						</div>
					)}
					{isLicenseAssignedToUser && isUserInvited && (
						<div className="flex gap-1 mt-2">
							<IconImage
								icon={CheckIcon}
								iconSize={18}
								className="stroke-[3] stroke-blue"
							/>
							<Text color="text-blue">Licence successfully assigned</Text>
						</div>
					)}
				</div>
			</div>
		</section>
	);
};

export default EditLicenseDialog;
