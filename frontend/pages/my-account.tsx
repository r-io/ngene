import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import AccountBilling from 'components/organisms/AccountBilling';
import AccountDetails from 'components/organisms/AccountDetails';
import AccountLicense from 'components/organisms/AccountLicense';
import Layout from 'components/organisms/Layout';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const MyAccount: NextPage = () => {
	const [activeTab, setActiveTab] = useState('account-details');
	const handlePrivacyPolicyClick = () => {
		router.push('privacy-policy');
	};
	const router = useRouter();
	const { tab } = router.query;

	const handleTermsAndConditionsClick = () => {
		router.push('view-terms-and-conditions');
	};

	const navItems = [
		{
			id: 'account-details',
			label: 'Account Details',
		},
		{
			id: 'licence',
			label: 'Licence',
		},
		{
			id: 'billing',
			label: 'Billing',
		},
		{
			id: 'notifications',
			label: 'Notifications',
		},
	];

	const handleNavClick = (id: string) => {
		router.push(`/my-account?tab=${id}`);
	};

	useEffect(() => {
		if (tab) {
			setActiveTab(tab as string);
		}
	}, [tab]);

	return (
		<Layout>
			<div className="h-[calc(100vh-48px)] grid grid-cols-[16rem_minmax(350px,_1fr)]">
				<nav className="flex flex-col w-64 h-full bg-gray-900">
					<div className="px-3 py-4 border-b border-gray-800">
						<Text
							className="items-center text-sm"
							type="bold"
							color="text-gray-300"
						>
							My Account
						</Text>
					</div>
					<ul>
						{navItems.map((item) => (
							<li
								key={item.id}
								className={`group border-b border-gray-800 hover:bg-primary hover:cursor-pointer ${
									activeTab === item.id && 'bg-gray-1000 text-primary'
								}`}
							>
								<span
									tabIndex={0}
									role="button"
									className="block w-full h-full px-3 py-4"
									onClick={() => handleNavClick(item.id)}
								>
									<Text
										className="items-center ml-2 text-xs text-left group-hover:text-white"
										color={
											activeTab === item.id ? 'text-primary' : 'text-gray-500'
										}
									>
										{item.label}
									</Text>
								</span>
							</li>
						))}
					</ul>
				</nav>
				<div className="flex flex-col items-center pt-12 w-full h-full bg-[#F9FAFB] p-8 overflow-y-auto">
					{activeTab === 'account-details' && <AccountDetails />}
					{activeTab === 'licence' && <AccountLicense />}
					{activeTab === 'billing' && <AccountBilling />}
					{activeTab !== 'account-details' &&
						activeTab !== 'licence' &&
						activeTab !== 'billing' && (
							<>
								<section className="max-w-[830px] w-full mb-8 grow">
									<h1 className="text-xl text-center uppercase">
										Under construction
									</h1>
								</section>
							</>
						)}
					<div className="w-full">
						<hr className="w-full border-gray-200" />
						<div className="flex items-center justify-center">
							<Button
								type="tertiary"
								className="m-8 font-normal"
								onClick={handlePrivacyPolicyClick}
							>
								View NGENE Privacy Policy →
							</Button>
							<Button
								type="tertiary"
								className="m-8 font-normal"
								onClick={handleTermsAndConditionsClick}
							>
								View T&apos;s and C&apos;s →
							</Button>
						</div>
					</div>
				</div>
			</div>
		</Layout>
	);
};

export default MyAccount;
