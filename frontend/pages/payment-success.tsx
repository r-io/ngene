import { CheckCircleIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Divider from 'components/atoms/Divider';
import Text from 'components/atoms/Text';
import Layout from 'components/organisms/Layout';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useSuccessCheckoutMutation } from 'redux/api/checkoutAPI';
import { useGetPricesQuery } from 'redux/api/userLicenseAPI';
import { useAppDispatch } from 'redux/hooks';
import { logoutUser } from 'redux/slices/userSlice';

const PaymentSuccess = () => {
	const dispatch = useAppDispatch();
	const router = useRouter();
	const { accountExists, sessionId, priceId, schoolName } = router.query;
	const [successCheckout, { data, isSuccess }] = useSuccessCheckoutMutation();

	const {data:priceData,isSuccess: getPricesSuccess } = useGetPricesQuery();

	const mapPriceId = (priceId: string) => {
		const license = { name: '', duration: 0, account_license: 1 ,stripe_price_id: ''};
	
		// Fetch all the account-license entries which have a 'stripe_price_id'
		const accountLicenses = priceData;
	
		// Filter the licenses to the 8 available options.
		const standardLicenses = accountLicenses!.filter((e)=>(e.account === 'Regular'));
	
		const regularStandardLicenseOneYear = standardLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_1'))[0];
		const regularStandardLicenseThreeYears = standardLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_3'))[0];
		const regularAdvancedLicenseOneYear = standardLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_1'))[0];
		const regularAdvancedLicenseThreeYears = standardLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_3'))[0];
	
		const academicLicenses = accountLicenses!.filter((e)=>(e.account === 'Academic'));
	
		const academicStandardLicenseOneYear = academicLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_1'))[0];
		const academicStandardLicenseThreeYears = academicLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_3'))[0];
		const academicAdvancedLicenseOneYear = academicLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_1'))[0];
		const academicAdvancedLicenseThreeYears = academicLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_3'))[0];
	
		if (process.env.STRIPE_PRICE_IDS !== undefined) {
			const priceIds = process.env.STRIPE_PRICE_IDS.split(',');
	
			// Stripe price ID's no longer mapped to an account-license entry via the
			// account-license id which changes per environment, instead they will be mapped
			// via the stripe_price_id which is set in strapi.
	
			switch (priceId) {
				// Regular Licenses (The standard option in the frontend)
				case regularStandardLicenseOneYear.stripe_price_id:
					license['name'] = 'Regular';
					license['duration'] = regularStandardLicenseOneYear.duration_in_days;
					license['account_license'] = regularStandardLicenseOneYear.id;
					license['stripe_price_id']= regularStandardLicenseOneYear.stripe_price_id;
					break;
				case regularStandardLicenseThreeYears.stripe_price_id:
					license['name'] = 'Regular';
					license['duration'] = regularStandardLicenseThreeYears.duration_in_days;
					license['account_license'] = regularStandardLicenseThreeYears.id;
					license['stripe_price_id']= regularStandardLicenseThreeYears.stripe_price_id;
					break;
				case regularAdvancedLicenseOneYear.stripe_price_id:
					license['name'] = 'Regular';
					license['duration'] = regularAdvancedLicenseOneYear.duration_in_days;
					license['account_license'] = regularAdvancedLicenseOneYear.id;
					license['stripe_price_id']= regularAdvancedLicenseOneYear.stripe_price_id;
					break;
				case regularAdvancedLicenseThreeYears.stripe_price_id:
					license['name'] = 'Regular';
					license['duration'] = regularAdvancedLicenseThreeYears.duration_in_days;
					license['account_license'] = regularAdvancedLicenseThreeYears.id;
					license['stripe_price_id']= regularAdvancedLicenseThreeYears.stripe_price_id;
					break;
	
				// Academic Licenses (Under the academic license tab in the frontend)
				case academicStandardLicenseOneYear.stripe_price_id:
					license['name'] = 'Academic';
					license['duration'] = academicStandardLicenseOneYear.duration_in_days;
					license['account_license'] =academicStandardLicenseOneYear.id;
					license['stripe_price_id']=academicStandardLicenseOneYear.stripe_price_id;
					break;
				case academicStandardLicenseThreeYears.stripe_price_id:
					license['name'] = 'Academic';
					license['duration'] = academicStandardLicenseThreeYears.duration_in_days;
					license['account_license'] = academicStandardLicenseThreeYears.id;
					license['stripe_price_id']=academicStandardLicenseThreeYears.stripe_price_id;
					break;
				case academicAdvancedLicenseOneYear.stripe_price_id:
					license['name'] = 'Academic';
					license['duration'] = academicAdvancedLicenseOneYear.duration_in_days;
					license['account_license'] = academicAdvancedLicenseOneYear.id;
					license['stripe_price_id']=academicAdvancedLicenseOneYear.stripe_price_id;
					break;
				case academicAdvancedLicenseThreeYears.stripe_price_id:
					license['name'] = 'Academic';
					license['duration'] = academicAdvancedLicenseThreeYears.duration_in_days;
					license['account_license'] = academicAdvancedLicenseThreeYears.id;
					license['stripe_price_id']=academicAdvancedLicenseThreeYears.stripe_price_id;
					break;
				// Classroom Licenses are not assigned via stripe purchases.
				default:
			}
		}
		return license;
	};

	useEffect(() => {
		// If you do not have a sessionId then you are not coming from the checkout page
		// and will be given the trial version
		if (sessionId && priceData) {
			const mappedLicense = mapPriceId(String(priceId));

			const today = new Date();
			const expiryDate = new Date();
			expiryDate.setDate(expiryDate.getDate() + mappedLicense.duration);

			successCheckout({
				sessionId: String(sessionId),
				account_license_id: mappedLicense.account_license,
				start_date: today.toISOString(),
				expiry_date: expiryDate.toISOString(),
				school_name: String(schoolName),
				license_name: mappedLicense.name,
			});
		}
		// eslint-disable-next-line
	}, [router.query,priceData]);

	useEffect(() => {
		if (data && isSuccess && !accountExists) {
			dispatch(logoutUser());
		}
		// eslint-disable-next-line
	}, [data, isSuccess, accountExists]);

	return (
		<Layout removeProtection backgroundColour="bg-[#F4F5F7]">
			<div className="min-h-[210px] my-32 w-[400px] mx-auto bg-white shadow-md rounded-lg p-6">
				<div className="flex items-center justify-between pb-5">
					{
						!sessionId &&
					<Text color="text-gray-1000" type="bold" className="text-lg">
						Trial licence creation successful!
					</Text>
					}
					{
						sessionId &&
					<Text color="text-gray-1000" type="bold" className="text-lg">
						Payment Successful !
					</Text>
					}
					<CheckCircleIcon width={20} height={20} className="stroke-2" />
				</div>
				<Divider className="mb-6 border-primary-500" />
				{accountExists ? (
					<>
						<Text color="text-black" className="text-sm mb-9">
							Thank you. You can now assign licences to yourself or others.
						</Text>
						<Button
							type="primary"
							className="m-auto"
							onClick={() => router.push('my-account?tab=licence')}
						>
							Manage licences
						</Button>
					</>
				) : (
					<Text color="text-black" className="text-sm mb-9">
						Thank you. You will shortly receive an email with a link to confirm your account, after which you can access Ngene.
					</Text>
				)}
			</div>
		</Layout>
	);
};

export default PaymentSuccess;
