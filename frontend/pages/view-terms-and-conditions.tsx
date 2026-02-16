import TermsAndConditionsText from 'components/atoms/TermsAndConditions';
import Layout from 'components/organisms/Layout';

const PrivacyPolicy = () => {
	return (
		<Layout removeProtection>
			<div className="flex bg-white grow shadow-lg rounded p-10 justify-between items-center max-w-[830px] mx-auto mb-8">
				<TermsAndConditionsText />
			</div>
		</Layout>
	);
};

export default PrivacyPolicy;
