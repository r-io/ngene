import AdminLicenseTable from 'components/molecules/AdminLicenseTable';
import MemberLicenseTable from 'components/molecules/MemberLicenseTable';
import UpgradeLicense from 'pages/upgrade-license';
import { useEffect, useState } from 'react';
import { useGetUserLicenseQuery } from 'redux/api/userLicenseAPI';
import { IUserLicense } from 'types/UserLicense';

const AccountLicense: React.FC = () => {
	const [memberLicense, setMemberLicense] = useState<IUserLicense | null>(null);
	const [adminLicenses, setAdminLicenses] = useState<IUserLicense[]>([]);
	const [isUserLicenseMember, setIsUserLicenseMember] = useState(false);
	const [licenseToUpgrade, setLicenseToUpgrade] = useState<IUserLicense | null>(
		null
	);
	const [upgradeLicenseView, setUpgradeLicenseView] = useState(false);
	const { data, isSuccess, refetch } = useGetUserLicenseQuery();

	useEffect(() => {
		if (data && isSuccess) {
			if (data.user_licenses_member) {
				setMemberLicense(data.user_licenses_member);
			}
			setAdminLicenses(data.user_licenses_admin || []);
			setIsUserLicenseMember(Boolean(data.user_licenses_member));
		}
		// eslint-disable-next-line
	}, [data, isSuccess]);

	const handleLicenseChanges = () => {
		refetch();
	};

	const handleUpgradeClick = (license: IUserLicense) => {
		setUpgradeLicenseView(true);
		setLicenseToUpgrade(license);
	};

	const onCancelUpgrade = ()=>{
		setUpgradeLicenseView(false);
	}

	return (
		<div className="w-full mb-8 grow">
			<section className="px-8">
				<div className="pb-8 overflow-auto">
					<h1 className="text-xl text-center uppercase">Licences</h1>
					{!upgradeLicenseView && (
						<>
							<MemberLicenseTable
								onHandleLicenseChanges={handleLicenseChanges}
								license={memberLicense}
							/>
						</>
					)}
					{!upgradeLicenseView && (
						<>
							<AdminLicenseTable
								licenses={adminLicenses}
								onHandleLicenseChanges={handleLicenseChanges}
								onUpgradeClick={handleUpgradeClick}
								isUserLicenseMember={isUserLicenseMember}
							/>
						</>
					)}
					{upgradeLicenseView && licenseToUpgrade && (
						<UpgradeLicense 
						userLicense={licenseToUpgrade} 
						onCancelUpgrade={onCancelUpgrade}
						/>
					)}
				</div>
			</section>
		</div>
	);
};

export default AccountLicense;
