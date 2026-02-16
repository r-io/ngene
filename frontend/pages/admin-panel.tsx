import Text from 'components/atoms/Text';
import Analytics from 'components/organisms/Analytics';
import CreateFreeLicense from 'components/organisms/CreateFreeLicense';
import Layout from 'components/organisms/Layout';
import Licenses from 'components/organisms/Licenses';
import Users from 'components/organisms/Users';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useAppSelector } from 'redux/hooks';

import ProtectedPage from 'utils/ProtectedPage';

const AdminPanel: NextPage = () => {
	const [activeTab, setActiveTab] = useState('admin-panel');
	const user = useAppSelector((state) => state.user);
	const handlePrivacyPolicyClick = () => {
		router.push('privacy-policy');
	};
	const router = useRouter();
	const { tab, search } = router.query;

	const handleTermsAndConditionsClick = () => {
		router.push('view-terms-and-conditions');
	};

	const navItems = [
		{
			id: 'licenses',
			label: 'Licences',
		},
		{
			id: 'users',
			label: 'Users',
		},
		{
			id: 'analytics',
			label: 'Analytics',
		},
		{
			id: 'create-free-license',
			label: 'Create Free Licence',
		},
	];

	const handleNavClick = (id: string) => {
		router.push(`/admin-panel?tab=${id}`);
	};

	useEffect(() => {
		if (tab) {
			setActiveTab(tab as string);
		}
	}, [tab]);

	return (
		<ProtectedPage>
			<Layout>
				<div className="h-[calc(100vh-48px)] grid grid-cols-[16rem_minmax(350px,_1fr)]">
					<nav className="flex flex-col w-64 h-full bg-gray-900">
						<div className="px-3 py-4 border-b border-gray-800">
							<Text
								className="items-center text-sm"
								type="bold"
								color="text-gray-300"
							>
								Admin Panel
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
						{activeTab === 'licenses' && <Licenses />}
						{activeTab === 'users' && <Users />}
						{activeTab === 'analytics' && <Analytics />}
						{activeTab === 'create-free-license' && <CreateFreeLicense />}

						<div className="w-full"></div>
					</div>
				</div>
			</Layout>
		</ProtectedPage>
	);
};

export default AdminPanel;
