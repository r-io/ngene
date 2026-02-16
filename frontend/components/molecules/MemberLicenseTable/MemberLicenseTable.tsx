import { InformationCircleIcon } from '@heroicons/react/24/outline';
import Text from 'components/atoms/Text';
import Modal from 'components/molecules/Modal';
import LeaveTeamDialog from 'components/organisms/LeaveTeamDialog';
import React, { useEffect, useState } from 'react';
import { useAppSelector } from 'redux/hooks';
import { IUserLicense } from 'types/UserLicense';

interface MemberLicenseTableProps {
	license: IUserLicense | null;
	onHandleLicenseChanges: () => void;
}

const MemberLicenseTable: React.FC<MemberLicenseTableProps> = ({
	license,
	onHandleLicenseChanges,
}) => {
	const user = useAppSelector((state) => state.user);
	const [showLeaveTeamDialog, setShowLeaveTeamDialog] = useState(false);
	const [licenseId, setLicenseId] = useState<number | undefined>();
	const [licenseName, setLicenseName] = useState<string>('');
	const [isLicenseExpired, setIsLicenseExpired] = useState(false);

	useEffect(() => {
		if (
			license &&
			license.expiry_date &&
			new Date() > new Date(license?.expiry_date)
		) {
			setIsLicenseExpired(true);
		}
	}, [license]);

	const transformPeriod = (value: string) => {
		let string = '';
		switch (value) {
			case 'MONTHLY_1':
				string = '1 month';
				break;
			case 'MONTHLY_3':
				string = '3 month';
				break;
			case 'YEARLY_1':
				string = '1 year';
				break;
			case 'YEARLY_3':
				string = '3 year';
				break;
			default:
				break;
		}
		return string;
	};

	const handleLeaveTeam = () => {
		setLicenseId(license?.id);
		setLicenseName(license?.account_license.account || '');
		setShowLeaveTeamDialog(true);
	};

	const getRowStatus = (row: IUserLicense) => {
		if (new Date() > new Date(row.expiry_date)) {
			return 'Expired';
		} else {
			return 'Active';
		}
	};

	const borderVariants = {
		Expired: 'border-red-500',
		Active: 'border-blue',
		Unassigned: '',
	};

	const textVariants = {
		Expired: 'text-red-500',
		Active: 'text-blue',
		Unassigned: '',
	};

	const baseUrl = window.location.origin;
	const supportUrl = `${baseUrl}/support-centre?tab=contact-us`;
	const supportLinkTextLeading = 'Your licence does not have an administrator, this may cause issues with your account. Please contact our ';
	const supportLinkText = 'support ';
	const supportLinkTextTrailing = ' team for adjustments.';

	return (
		<>
			<React.Fragment>
				<Text
					className={
						'font-inter font-thin tracking-normal !text-xl my-6 uppercase'
					}
					color="text-gray-900"
				>
					Your Licence
				</Text>

				<div
					className={
						'm-auto p-4 bg-white rounded-md shadow-lg border inline-block'
					}
				>
					<div
						className={'grid gap-2 grid-cols-[repeat(7,minmax(100px,180px))]'}
					>
						<Text type="bold" className="pl-2 text-sm" color="gray-1000">
							Type
						</Text>
						<Text type="bold" className="pl-2 text-sm" color="gray-1000">
							Tier
						</Text>
						<Text type="bold" className="pl-2 text-sm" color="gray-1000">
							Duration
						</Text>
						<Text type="bold" className="pl-2 text-sm" color="gray-1000">
							ID
						</Text>
						<Text type="bold" className="pl-2 text-sm" color="gray-1000">
							Expires On
						</Text>
						<Text type="bold" className="pl-2 text-sm" color="gray-1000">
							Status
						</Text>
						<Text type="bold" className="pl-2 text-sm" color="gray-1000">
							Assigned by
						</Text>
						<div className="border border-solid flex items-center justify-center h-full border-primary-250 bg-[#F9F9FA] p-2">
							<Text className="text-sm">
								{license?.account_license.account || '-'}
							</Text>
						</div>
						<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
							<Text className="overflow-hidden text-sm text-ellipsis">
								{license?.account_license.license === 'Basic'
									? 'Trial'
									: license?.account_license.license || '-'}
							</Text>
						</div>
						<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
							<Text className="overflow-hidden text-sm text-ellipsis">
								{license?.account_license.period
									? transformPeriod(license?.account_license.period)
									: '--'}
							</Text>
						</div>
						<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
							<Text className="overflow-hidden text-sm text-ellipsis">
								{license?.license_number || '-'}
							</Text>
						</div>
						<div
							className={`border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2 ${
								isLicenseExpired && 'border-red-500'
							}`}
						>
							<Text
								className={`overflow-hidden text-sm text-ellipsis ${
									isLicenseExpired && 'font-semibold'
								}`}
								color={isLicenseExpired ? 'text-red-500' : ''}
							>
								{license?.expiry_date || '-'}
							</Text>
						</div>
						<div
							className={`flex items-center justify-center border border-solid bg-[#F9F9FA] p-2 ${
								borderVariants[license ? getRowStatus(license) : 'Unassigned']
							}`}
						>
							<Text
								color={
									textVariants[license ? getRowStatus(license) : 'Unassigned']
								}
								type="semibold"
								className="!block overflow-hidden text-sm text-ellipsis text-center"
							>
								{license ? getRowStatus(license) : '-'}
							</Text>
						</div>
						<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
							<Text className="overflow-hidden text-sm text-ellipsis">
								{license?.member
									? `${license?.member?.firstName} ${license?.member?.lastName}`
									: '-'}
								{license?.member?.email === user?.email && ' (You)'}
							</Text>
						</div>
					</div>
					{license?.admin === null && 
						<Text color={'text-primary'} className="mt-4 text-xs" >
							<InformationCircleIcon className="h-4 mr-1" />
								{supportLinkTextLeading} 
								<a href={supportUrl} className='text-blue-500 underline ml-1 mr-1'>
									{supportLinkText}
								</a> 
								{supportLinkTextTrailing}
						</Text>
					}
					{license && license?.admin !== null && license.admin?.email !== user.email && (
						<>
							<Text color={'text-primary'} className="mt-4 text-xs">
								<InformationCircleIcon className="h-4 mr-1" />
								Your licence is managed{' '}
								{`${license.admin?.firstName} ${license.admin?.lastName}`}. Please
								contact your team administrator at {license.admin?.email} for
								adjustments.
							</Text>
							{/* <ButtonWithIcon
								className="mt-4"
								icon={ArrowRightOnRectangleIcon}
								title="Leave team"
								onClick={handleLeaveTeam}
								type="secondary"
							/> */}
						</>
					)}
				</div>
				<Modal
					open={showLeaveTeamDialog}
					setOpen={setShowLeaveTeamDialog}
					backdrop
				>
					<LeaveTeamDialog
						id={licenseId}
						name={licenseName}
						onCloseDialog={() => setShowLeaveTeamDialog(false)}
						onRefetch={onHandleLicenseChanges}
					/>
				</Modal>
			</React.Fragment>
		</>
	);
};

export default MemberLicenseTable;
