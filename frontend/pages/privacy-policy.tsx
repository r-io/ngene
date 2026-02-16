import PrivacyPolicy from 'components/atoms/PrivacyPolicy';
import Layout from 'components/organisms/Layout';

const ViewTermsAndConditions = () => {
	return (
		<Layout removeProtection>
			<div className="flex bg-white grow shadow-lg rounded p-10 justify-between items-center max-w-[830px] mx-auto mb-8">
				<PrivacyPolicy />
			</div>
		</Layout>
	);
};

export default ViewTermsAndConditions;
