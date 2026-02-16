import { ArrowPathIcon, PencilIcon, PlusIcon } from '@heroicons/react/24/outline';
import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import EditLicenseDialog from 'components/molecules/EditLicenseDialog';
import Modal from 'components/molecules/Modal';
import { useRouter } from 'next/router';
import React, { ReactElement, useEffect, useState } from 'react';
import { Tooltip } from 'react-tooltip';
import { useResyncPurchasesMutation } from 'redux/api/userLicenseAPI';
import { useAppSelector } from 'redux/hooks';
import { IAccountLicense, IUserLicense } from 'types/UserLicense';
import Spinner from '../Spinner';
import UnnassignedLicensesWarning from '../UnnassignedLicensesWarning';

export type IAdminLicenseRow = {
	id?: number;
	licenseId: number;
	firstName: string;
	lastName: string;
	email: string;
	license_number: string;
	expiry_date: string;
	confirmed?: boolean;
	account_license: IAccountLicense;
	admin?: {
		firstName: string;
		lastName: string;
		email: string;
	};
	upgrade?: IUserLicense;
	pending_confirmation_user: {
		firstName: string;
		lastName: string;
		email: string;
	} | null;
};

type IAdminLicenseTableProps = {
	licenses: IUserLicense[];
	onHandleLicenseChanges: () => void;
	onUpgradeClick: (license: IUserLicense) => void;
	isUserLicenseMember: boolean;
};

const AdminLicenseTable: React.FC<IAdminLicenseTableProps> = ({
	licenses,
	onHandleLicenseChanges,
	onUpgradeClick,
	isUserLicenseMember,
}) => {
	const user = useAppSelector((state) => state.user);
	const [unassignedLicenses, setUnassignedLicenses] = useState(0);
	const router = useRouter();
	const [showEditLicenseDialog, setShowEditLicenseDialog] = useState(false);
	const [activeUser, setActiveUser] = useState<IAdminLicenseRow | undefined>();

	const [refreshPurchases, { data: refreshData, isSuccess: isRefreshLicenseSuccess, isLoading }] = useResyncPurchasesMutation();

	const transformPeriod = (value: string) => {
		let string = '';
		switch (value) {
			case 'WEEKLY_1':
				string = '1 week';
				break;
			case 'WEEKLY_2':
				string = '2 weeks';
				break;
			case 'MONTHLY_1':
				string = '1 month';
				break;
			case 'MONTHLY_2':
				string = '2 months';
				break;
			case 'MONTHLY_3':
				string = '3 months';
				break;
			case 'MONTHLY_6':
				string = '6 months';
				break;
			case 'YEARLY_1':
				string = '1 year';
				break;
			case 'YEARLY_3':
				string = '3 years';
				break;
			default:
				break;
		}
		return string;
	};


	const getRowStatus = (row: IAdminLicenseRow) => {
		if (new Date() > new Date(row.expiry_date)) {
			return 'Expired';
		} else if (row.confirmed === true) {
			return 'Active';
		} else if (row.confirmed === false) {
			return 'Pending';
		}
		return 'Unassigned';
	};

	const borderVariants = {
		Expired: 'border-red-500',
		Active: 'border-blue',
		Pending: 'border-gray-1000',
		Unassigned: 'border-gray-500',
	};

	const textVariants = {
		Expired: 'text-red-500',
		Active: 'text-blue',
		Pending: 'text-gray-1000',
		Unassigned: 'text-gray-500',
	};

	const handleUpgradeClick = (license?: IUserLicense) => {
		if (license) {
			onUpgradeClick(license);
		}
	};

	useEffect(() => {
		if (isRefreshLicenseSuccess) {
			window.location.reload();
		}
	}, [isRefreshLicenseSuccess]);

	useEffect(() => {
		if (licenses.length) {
			let totalUnassignedLicenses = 0;
			licenses.forEach((license) => {
				!license.member &&
					!license.pending_confirmation_user &&
					totalUnassignedLicenses++;
			});
			setUnassignedLicenses(totalUnassignedLicenses);
		}
	}, [licenses]);

	const renderRow = (
		row: IAdminLicenseRow,
		index: number
	): ReactElement => {
		if (!licenses) return <></>;
		return (
			<React.Fragment key={index + 1}>
				<div className="border border-solid flex items-center justify-center h-full border-primary-250 bg-[#F9F9FA] p-2">
					<Text className="text-sm">{row.account_license.account}</Text>
				</div>
				<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
					<Text className="overflow-hidden text-sm text-ellipsis">
						{row.account_license.license === 'Basic'
							? 'Trial'
							: row.account_license.license}
					</Text>
				</div>
				<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
					<Text className="overflow-hidden text-sm text-ellipsis">
						{transformPeriod(row.account_license.period)}
					</Text>
				</div>
				<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
					<Text className="overflow-hidden text-sm text-ellipsis">
						{row.license_number}
					</Text>
				</div>
				<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
					<Text className="overflow-hidden text-sm text-ellipsis">
						{row.expiry_date}
					</Text>
				</div>
				<div
					className={`flex items-center justify-center border border-solid bg-[#F9F9FA] p-2 ${
						borderVariants[
							row.pending_confirmation_user ? 'Pending' : getRowStatus(row)
						]
					}`}
				>
					<Text
						color={
							textVariants[
								row.pending_confirmation_user ? 'Pending' : getRowStatus(row)
							]
						}
						type="semibold"
						className="!block overflow-hidden text-sm text-ellipsis text-center"
					>
						{row.pending_confirmation_user ? 'Pending' : getRowStatus(row)}
					</Text>
				</div>
				<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
					{row.pending_confirmation_user ? (
						<Text className="overflow-hidden text-sm text-ellipsis">
							{row.pending_confirmation_user.firstName}{' '}
							{row.pending_confirmation_user.lastName}
						</Text>
					) : (
						<Text className="overflow-hidden text-sm text-ellipsis">
							{row.firstName} {row.lastName}{' '}
							{row.email === user?.email && ' (You)'}
						</Text>
					)}
				</div>
				<>
					<div className="flex items-center">
						<ButtonWithIcon
							title="Edit"
							type="secondary"
							icon={PencilIcon}
							onClick={() => {
								setActiveUser(row);
								setShowEditLicenseDialog(true);
							}}
						/>
					</div>
					{/* Classroom licenses cannot be upgraded */}
					{row.upgrade && row.account_license.account!=='Classroom' ? (
						<div className="flex items-center">
							<ButtonWithIcon
								title="Extend/Upgrade"
								type="secondary"
								icon={PlusIcon}
								onClick={() => handleUpgradeClick(row.upgrade)}
							/>
						</div>
					) : (
						<div />
					)}
				</>
			</React.Fragment>
		);
	};

	const renderContent = () => {
		const rows: IAdminLicenseRow[] = [];
		let total = 0;
		licenses.forEach((license) => {
			total += license.quantity;
			const startIndex = rows.length;
			const userData = license.pending_confirmation_user
				? license.pending_confirmation_user
				: license.member;
			rows.push({
				...userData,
				account_license: license.account_license,
				license_number: license.license_number,
				expiry_date: license.expiry_date,
				licenseId: license.id,
				pending_confirmation_user: license.pending_confirmation_user || null,
			});
			while (total > rows.length) {
				rows.push({
					firstName: '',
					lastName: '',
					email: '',
					account_license: license.account_license,
					license_number: license.license_number,
					expiry_date: license.expiry_date,
					licenseId: license.id,
					pending_confirmation_user: license.pending_confirmation_user || null,
				});
			}
			rows[startIndex].upgrade = license;
		});
		return rows.map((row, index) => renderRow(row, index));
	};

	const handleBuyMore = () => {
		// return router.push('/coming-soon');
		router.push('license-options?accountType=Regular&accountExists=true');
	};

	// Sync any missing licenses from stripe
	const handleResyncLicense = () => {
		refreshPurchases({email: user.email!});
	}

	const handleRefetch = () => {
		onHandleLicenseChanges();
	};

	return (
		<>
			<Text
				className={
					'font-inter font-thin tracking-normal !text-xl my-6 uppercase'
				}
				color="text-gray-900"
			>
				Licences you manage
			</Text>
			{isLoading && <Spinner />}
			{unassignedLicenses > 0 && (
				<UnnassignedLicensesWarning total={unassignedLicenses} />
			)}
			{licenses.length > 0 && (
				<div
					className={
						'm-auto p-4 bg-white rounded-md shadow-lg border inline-block'
					}
				>
					<div
						className={
							'grid gap-2 grid-cols-[repeat(7,minmax(100px,180px))_80px_180px]'
						}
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
								Assigned to
							</Text>
							<>
								<span></span>
								<span></span>
							</>
							{renderContent()}
						
					</div>
				</div>
			)}
			<div>
				<ButtonWithIcon
					className="mt-4"
					icon={PlusIcon}
					title="Buy more licences"
					onClick={handleBuyMore}
				/>
			</div>

			<div 
						className=""	
						data-tooltip-id={`tooltip-${1}`}
						data-tooltip-content={'If you are missing any licences you have purchased, click here to re-sync your purchase.'}
					>
					<ButtonWithIcon
						className="mt-4"
						icon={ArrowPathIcon}
						title="Refresh licences"
						onClick={handleResyncLicense}
					/>
			<Tooltip className="z-10" id={`tooltip-${1}`} place={'left'} noArrow={true} />
			</div>

			<Modal
				open={showEditLicenseDialog}
				setOpen={setShowEditLicenseDialog}
				backdrop
				closeButton
				size="3xl"
			>
				{activeUser && (
					<EditLicenseDialog
						currentUser={activeUser}
						onRefetch={handleRefetch}
						onUpgradeClick={() => handleUpgradeClick(activeUser.upgrade)}
						isUserLicenseMember={isUserLicenseMember}
					/>
				)}
			</Modal>
		</>
	);
};

export default AdminLicenseTable;
