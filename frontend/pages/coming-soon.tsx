import Heading from 'components/atoms/Heading';
import Layout from 'components/organisms/Layout';

const ComingSoon = () => {
	return (
		<Layout removeProtection>
			<div className="flex flex-col items-center pt-12 w-full h-full bg-[#F9FAFB]">
				<section className="max-w-[830px]">
					<Heading type="h1">Feature coming soon</Heading>
				</section>
			</div>
		</Layout>
	);
};

export default ComingSoon;
