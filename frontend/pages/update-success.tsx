import { CheckCircleIcon } from '@heroicons/react/24/outline';
import ButtonLink from 'components/atoms/ButtonLink';
import Divider from 'components/atoms/Divider';
import Text from 'components/atoms/Text';
import Layout from 'components/organisms/Layout';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useSuccessCheckoutMutation } from 'redux/api/checkoutAPI';

const PaymentSuccess = () => {
	const router = useRouter();
	const { sessionId, ul, al, d } = router.query;
	const [successCheckout, { data, isSuccess }] = useSuccessCheckoutMutation();

	useEffect(() => {
		if (sessionId) {
			successCheckout({
				sessionId: String(sessionId),
				account_license: String(al),
				user_license: String(ul),
				duration: String(d),
			});
		}
		// eslint-disable-next-line
	}, [router.query]);

	useEffect(() => {
		if (data && isSuccess) {
			// dispatch(logoutUser());
		}
	}, [data, isSuccess]);

	return (
		<Layout projectName="" removeProtection backgroundColour="bg-[#F4F5F7]">
			<div className="h-[210px] my-32 w-[400px] mx-auto bg-white shadow-md rounded-lg p-6">
				<div className="flex items-center justify-between pb-5">
					<Text color="text-gray-1000" type="bold" className="text-lg">
						Payment Successful!
					</Text>
					<CheckCircleIcon width={20} height={20} className="stroke-2" />
				</div>
				<Divider className="mb-6 border-primary-500" />
				<Text color="text-black" className="text-sm mb-9">
					Your receipt has been emailed to you. Thank you
				</Text>
				<ButtonLink
					href="/my-account?tab=licence"
					className="w-full font-bold uppercase rounded-full"
					navigate="next"
				>
					Back to Home Page
				</ButtonLink>
			</div>
		</Layout>
	);
};

export default PaymentSuccess;
