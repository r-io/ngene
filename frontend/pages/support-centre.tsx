import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import ContactUs from 'components/organisms/ContactUs';
import FAQs from 'components/organisms/FAQs';
import Forum from 'components/organisms/Forum';
import Layout from 'components/organisms/Layout';
import Manual from 'components/organisms/Manual';
import TutorialVideos from 'components/organisms/TutorialVideos';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const SupportCentre: NextPage = () => {
	const [activeTab, setActiveTab] = useState('faq');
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
			id: 'faq',
			label: 'Frequently Asked Questions',
		},
		{
			id: 'tutorial-videos',
			label: 'Tutorial Videos',
		},
		{
			id: 'manual',
			label: 'Manual',
		},
		{
			id: 'forum',
			label: 'Forum',
		},
		{
			id: 'contact-us',
			label: 'Contact us',
		},
	];

	const handleNavClick = (id: string) => {
		router.push(`/support-centre?tab=${id}`);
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
							Support Centre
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
					{activeTab === 'faq' && <FAQs />}
					{activeTab === 'tutorial-videos' && <TutorialVideos />}
					{activeTab === 'manual' && <Manual />}
					{activeTab === 'forum' && <Forum />}
					{activeTab === 'contact-us' && <ContactUs />}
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

export default SupportCentre;
