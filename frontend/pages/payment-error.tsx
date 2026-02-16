import { XCircleIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import ButtonLink from 'components/atoms/ButtonLink';
import Divider from 'components/atoms/Divider';
import Text from 'components/atoms/Text';
import Layout from 'components/organisms/Layout';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useGenerateCheckoutMutation } from 'redux/api/checkoutAPI';

const PaymentError = () => {
	const router = useRouter();

	const { priceId, quantity, basicLicenseError } = router.query;
	const [generateCheckout, { data, isSuccess }] = useGenerateCheckoutMutation();

	useEffect(() => {
		if (isSuccess && data) {
			router.push(data.url);
		}
	}, [isSuccess, data]);

	const handleRetryPaymentClick = () => {
		if (!priceId || !quantity) return;
		generateCheckout({
			priceId: priceId as string,
			quantity: parseInt(quantity as string),
		});
	};

	return (
		<Layout removeProtection backgroundColour="bg-[#F4F5F7]">
			<div className="my-32 w-[400px] mx-auto bg-white shadow-md rounded-lg p-6">
				<div className="flex items-center justify-between pb-5">
					<Text color="text-gray-1000" type="bold" className="text-lg">
						Something went wrong...
					</Text>
					<XCircleIcon width={20} height={20} className="stroke-2" />
				</div>
				<Divider className="mb-6 border-primary-500" />
				<Text
					color="text-black"
					className="pr-3 text-sm break-words mb-9"
					display="block"
				>
					{basicLicenseError?.length ? (
						<>You’ve already used the Trial Version</>
					) : (
						<>
							There was an issue with your payment and we couldn’t complete the
							transaction. If you continue to experience this problem, please
							contact us at{' '}
							<a href="mailto:sales@choice-metrics.com" className="font-bold text-primary">
								{'sales@choice-metrics.com'}
							</a>
						</>
					)}
				</Text>
				<div className="flex gap-x-2">
					<Button
						className="w-full font-bold uppercase"
						navigate="next"
						onClick={handleRetryPaymentClick}
						isDisabled={Boolean(basicLicenseError?.length)}
					>
						Retry Payment
					</Button>
					<ButtonLink
						href="/license-options?accountType=Regular&accountExists=true"
						className="w-full font-bold uppercase rounded-full"
						style="secondary"
					>
						Back to Order
					</ButtonLink>
				</div>
			</div>
		</Layout>
	);
};

export default PaymentError;
