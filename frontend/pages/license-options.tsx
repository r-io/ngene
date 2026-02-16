import { ArrowRightIcon } from '@heroicons/react/24/solid';
import Button from 'components/atoms/Button';
import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import FeatureBreakdown from 'components/molecules/FeatureBreakdown';
import LicenseTypeCard, {
	ILicenseTypeProps,
} from 'components/molecules/LicenseTypeCard/LicenseTypeCard';
import Layout from 'components/organisms/Layout';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useGetUserMutation } from 'redux/api/authAPI';
import { useGenerateCheckoutMutation } from 'redux/api/checkoutAPI';
import { useCreateLicenseMutation, useGetPricesQuery } from 'redux/api/userLicenseAPI';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import { loadUser } from 'redux/slices/userSlice';

type IAccountType = 'Regular' | 'Academic' | 'Team';

const LicenseOptions = () => {
	const router = useRouter();
	const user = useAppSelector((state) => state.user);
	const [accountType, setAccountType] = useState<IAccountType>('Academic');
	const [generateCheckout, { data, isSuccess }] = useGenerateCheckoutMutation();
	const [schoolName, setSchoolName] = useState('');
	const { accountExists } = router.query;
	const [
		createLicense,
		{
			data: createLicenseData,
			isSuccess: createLicenseIsSuccess,
			isError: createLicenseIsError,
		},
	] = useCreateLicenseMutation();
	const [showFullFeatureBreakdown, setshowFullFeatureBreakdown] =
		useState(true);

	const dispatch = useAppDispatch();
	const [getUser, { data: userData, isSuccess: userIsSuccess }] =
		useGetUserMutation();
	const [isLicenseExpired, setIsLicenseExpired] = useState(false);

	const {data:priceData,isSuccess: getPricesSuccess } = useGetPricesQuery();

	useEffect(()=>{
		if(getPricesSuccess){
			// TODO On success stop loading.
		}
	},[getPricesSuccess]);

	useEffect(() => {
		if (userIsSuccess && userData) {
			dispatch(loadUser(userData));
		}
	}, [userIsSuccess, userData, dispatch]);

	useEffect(() => {
		if (accountExists) {
			getUser();
		}
	}, [accountExists, getUser]);

	useEffect(() => {
		if (isSuccess && data) {
			router.push(data.url);
		}
		// eslint-disable-next-line
	}, [data, isSuccess]);

	const quantityOptions = new Array(10).fill('').map((_, index) => ({
		id: (index + 1).toString(),
		label: (index + 1).toString(),
	}));

	const handleLicenseButtonClick = (
		priceId: string | null,
		quantity: number
	) => {
		if (accountType === 'Academic' && schoolName.length === 0) {
			toast.error('Please enter a school name');
			window.scrollTo({ top: 0 });
			return;
		}

		if (user.id && priceId) {
			generateCheckout({
				priceId,
				quantity,
				email: user.email,
				school_name: schoolName,
				accountExists: true,
			});
			return;
		} else if (accountExists && !priceId) {
			const today = new Date();
			const expiryDate = new Date();
			expiryDate.setDate(expiryDate.getDate() + 30);
			const year = String(today.getFullYear()).slice(2, 4);
			const uuid = crypto.randomUUID();
			createLicense({
				account_license: String(accountType) === 'Regular' ? 1 : 6,
				start_date: today.toISOString(),
				expiry_date: expiryDate.toISOString(),
				school_name: schoolName ? String(schoolName) : '',
				license_name: String(accountType),
				license_number: `${year}-${uuid.slice(0, 6)}-01`,
			});
			return;
		}

		if (!priceId) {
			let url = `/terms-and-conditions?licenseType=basic&accountType=${accountType}`;
			if (schoolName.length > 0) {
				url += `&schoolName=${schoolName}`;
			}
			router.push(url);
			return;
		} else {
			let url = `/terms-and-conditions?price=${priceId}&quantity=${quantity}&accountType=${accountType}`;
			if (schoolName.length > 0) {
				url += `&schoolName=${schoolName}`;
			}
			router.push(url);
			return;
		}
	};

	const [licenseTypes, setLicenseTypes] = useState<ILicenseTypeProps[]>([
		{
			type: 'Trial',
			description: 'Try out all Standard features for 30 days.',
			items: [
				{
					id: 1,
					label: 'Experimental design output is redacted in the trial version.',
				},
			],
			buttonType: 'secondary',
			buttonText: 'TRY NOW',
			buttonIcon: 'next',
		},
		{
			type: 'Standard',
			items: [
				{ id: 1, label: 'Unlimited number of designs' },
				{ id: 2, label: 'Orthogonal designs' },
				{ id: 3, label: 'Efficient with local priors' },
				{ id: 4, label: 'User-specified constraints' },
			],
			buttonType: 'primary',
			buttonText: 'CHECKOUT',
			buttonIcon: 'next',
		},
		{
			type: 'Advanced',
			description: 'All Standard features, plus.',
			items: [
				{ id: 1, label: 'Efficient with bayesian priors' },
				{ id: 2, label: 'Advanced designs' },
				{ id: 3, label: 'Parallel design search' },
			],
			buttonType: 'primary',
			buttonText: 'CHECKOUT',
			buttonIcon: 'next',
		},
	]);

	const changePricing = (type: IAccountType) => {
		let standardPricing;
		let advancedPricing;
		let quantities;

		if (!process.env.STRIPE_PRICE_IDS) {
			return;
		}
		const priceIds = process.env.STRIPE_PRICE_IDS.split(',');

		const standardLicenses = priceData!.filter((e)=>(e.account === 'Regular'));

		const regularStandardLicenseOneYear = standardLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_1'))[0];
		const regularStandardLicenseThreeYears = standardLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_3'))[0];
		const regularAdvancedLicenseOneYear = standardLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_1'))[0];
		const regularAdvancedLicenseThreeYears = standardLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_3'))[0];

		const academicLicenses = priceData!.filter((e)=>(e.account === 'Academic'));

		const academicStandardLicenseOneYear = academicLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_1'))[0];
		const academicStandardLicenseThreeYears = academicLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_3'))[0];
		const academicAdvancedLicenseOneYear = academicLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_1'))[0];
		const academicAdvancedLicenseThreeYears = academicLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_3'))[0];

		if (type === 'Regular') {
			standardPricing = [
				{
					// USD $449 for 1 year (Price is updatable via stripe/strapi changes)
					id: regularStandardLicenseOneYear!.stripe_price_id,
					label: regularStandardLicenseOneYear!.price_label,
				},
				{
					// USD $899 for 3 years (Price is updatable via stripe/strapi changes)
					id: regularStandardLicenseThreeYears!.stripe_price_id,
					label: regularStandardLicenseThreeYears!.price_label,
				},
			];
			advancedPricing = [
				{
					// 'USD $599 for 1 year',
					id: regularAdvancedLicenseOneYear!.stripe_price_id,
					label: regularAdvancedLicenseOneYear!.price_label,
				},
				{
					// USD $1199 for 3 years',
					id:  regularAdvancedLicenseThreeYears!.stripe_price_id,
					label: regularAdvancedLicenseThreeYears!.price_label,
				},
			];
			quantities = quantityOptions;
		} else if (type === 'Academic') {
			standardPricing = [
				{
					// 'USD $299 for 1 year',
					id: academicStandardLicenseOneYear!.stripe_price_id,
					label: academicStandardLicenseOneYear!.price_label,
				},
				{
					//  'USD $599 for 3 years',
					id: academicStandardLicenseThreeYears!.stripe_price_id,
					label: academicStandardLicenseThreeYears!.price_label,
				},
			];
			advancedPricing = [
				{
					// 'USD $399 for 1 year'
					id: academicAdvancedLicenseOneYear!.stripe_price_id,
					label: academicAdvancedLicenseOneYear!.price_label,
				},
				{
					// 'USD $799 for 3 years',
					id: academicAdvancedLicenseThreeYears!.stripe_price_id,
					label: academicAdvancedLicenseThreeYears!.price_label,
				},
			];
			quantities = quantityOptions;
		} else if (type === 'Team') {
			standardPricing = [
				{
					// 'USD $299 for 1 year',
					id: priceIds[8],
					label: 'USD $299 for 1 year',
				},
				{
					// 'USD $599 for 3 years',
					id: priceIds[9],
					label: 'USD $599 for 3 years',
				},
			];
			advancedPricing = [
				{
					// 'USD $399 for 1 year',
					id: priceIds[10],
					label: 'USD $399 for 1 year',
				},
				{
					// 'USD $799 for 3 years',
					id: priceIds[11],
					label: 'USD $799 for 3 years',
				},
			];
			quantities = quantityOptions;
		}

		licenseTypes[1].pricingOptions = standardPricing;
		licenseTypes[1].quantityOptions = quantities;
		licenseTypes[2].pricingOptions = advancedPricing;
		licenseTypes[2].quantityOptions = quantities;
		setLicenseTypes([...licenseTypes]);
	};

	useEffect(() => {
		// const accountType = router.query.accountType as IAccountType;
		const accountType = 'Academic';
		if(getPricesSuccess){
			changePricing(accountType);
		}
		setAccountType(accountType);

		// Handle anchor scrolling
		if (router.query.anchor) {
			const element = document.getElementById(router.query.anchor as string);
			if (element) {
				element.scrollIntoView({ behavior: 'smooth', block: 'start' });
			}
		}
		// eslint-disable-next-line
	}, [router.query.accountType, router.query.anchor, getPricesSuccess]);

	const handleChangeAccountType = (type: string) => {
		if (['Regular', 'Academic', 'Team'].includes(type) && getPricesSuccess) {
			changePricing(type as IAccountType);
			setAccountType(type as IAccountType);
			setSchoolName('');
		}
	};

	const isLicenseInvalid = (
		licenses: { id: number; expiry_date: string }[] | undefined
	): boolean => {
		const today = new Date();
		let isInvalid = false;

		if (!licenses || licenses.length === 0) {
			isInvalid = true;
			return isInvalid;
		}
		licenses?.forEach((license) => {
			const licenseExpiryDate = new Date(license.expiry_date);
			if (today > licenseExpiryDate) {
				isInvalid = true;
			}
		});
		return isInvalid;
	};

	useEffect(() => {
		if (
			user &&
			user?.user_licenses_member &&
			isLicenseInvalid([user?.user_licenses_member])
		) {
			setIsLicenseExpired(true);
		}
	}, [user, user?.user_licenses_admin, user?.user_licenses_member]);

	useEffect(() => {
		if (createLicenseIsSuccess && createLicenseData) {
			router.push('/payment-success&accountExists=true');
		}
		// eslint-disable-next-line
	}, [createLicenseData, createLicenseIsSuccess]);

	useEffect(() => {
		if (createLicenseIsError) {
			router.push('/payment-error?basicLicenseError=true');
		}
		// eslint-disable-next-line
	}, [createLicenseIsError]);

	useEffect(() => {
		if (isLicenseExpired) {
			toast.error('Your licence has expired');
		}
	}, [isLicenseExpired]);

	return (
		<Layout removeProtection>
			<div className="flex flex-col items-center pt-12 w-full bg-[#F9FAFB] pb-8">
				<div className="max-w-[830px] w-full">
					<Text
						className="w-full text-left font-inter font-extralight tracking-normal !text-xl my-6"
						color="text-gray-900"
					>
						LICENCE OPTIONS
					</Text>
					<div className="flex flex-col w-full p-4 mb-[26px] rounded bg-gray-1000 px-36">
						<p className="mb-4 mr-4 text-xl font-bold text-white">Type</p>
						<div className="flex gap-x-2">
							<Button
								type="license"
								onClick={() => handleChangeAccountType('Regular')}
								isSelected={accountType === 'Regular'}
							>
								Regular
							</Button>
							<Button
								type="license"
								onClick={() => handleChangeAccountType('Academic')}
								isSelected={accountType === 'Academic'}
							>
								Academic
							</Button>
							<Button
								type="license"
								onClick={() => handleChangeAccountType('Team')}
								isSelected={accountType === 'Team'}
							>
								Classroom
							</Button>
						</div>

						{accountType === 'Academic' && (
							<>
								<div className="flex items-center w-full mt-4">
									<p className="mr-4 text-sm font-bold text-white">
										Name of School*
									</p>
									<div>
										<style>
											{`
												input::placeholder {
													font-size: 14px; /* Adjust the size as needed */
												}
											`}
										</style>
										<Input
											className="w-[360px]"
											type="text"
											value={schoolName}
											onChange={setSchoolName}
											placeholder="Please enter the name of the academic institution"
											required
										/>
									</div>
								</div>
							</>
						)}
					</div>
					{accountType === 'Team' && (
						<div>
							<Button
								width={200}
								type="primary"
								onClick={() => {
									window.open(
										'http://www.choice-metrics.com/contact.html#enquiries',
										'_blank'
									);
								}}
								isSelected={false}
							>
								Contact Us
							</Button>
						</div>
					)}
					{accountType !== 'Team' && (
						<section className="max-w-[830px] grid grid-cols-3 gap-4">
							{(licenseTypes as ILicenseTypeProps[]).map((license) => {
								//only show advanced card for Classroom ('Team') accounts
								// if (
								// 	(accountType === 'Team' && license.type === 'Advanced') ||
								// 	accountType !== 'Team'
								// )
								return (
									<LicenseTypeCard
										key={`${license.type}-${JSON.stringify(license.pricingOptions)}`}
										type={license.type}
										items={license.items}
										description={license.description}
										buttonType={license.buttonType}
										buttonText={license.buttonText}
										buttonIcon={license.buttonIcon}
										pricingOptions={license.pricingOptions}
										quantityOptions={license.quantityOptions}
										onButtonClick={handleLicenseButtonClick}
									/>
								);
							})}
						</section>
					)}
					{accountType !== 'Team' && (
						<Button
							type="tertiary"
							size="xs"
							onClick={() =>
								setshowFullFeatureBreakdown(!showFullFeatureBreakdown)
							}
						>
							{showFullFeatureBreakdown ? 'Hide' : 'View'} full feature list
							{!showFullFeatureBreakdown && (
								<ArrowRightIcon className="ml-2" height={16} />
							)}
						</Button>
					)}
				</div>
			</div>
			{showFullFeatureBreakdown && (
				<div className="flex flex-col items-center w-full" id="feature-breakdown">
					<FeatureBreakdown />
				</div>
			)}
		</Layout>
	);
};

export default LicenseOptions;
