import { TrashIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Divider from 'components/atoms/Divider';
import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import DurationCard from 'components/molecules/DurationCard';
import LicenseTypeCard from 'components/molecules/LicenseTypeCard';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useGenerateCustomCheckoutMutation } from 'redux/api/checkoutAPI';
import { useGetPricesQuery } from 'redux/api/userLicenseAPI';
import { IAccountLicense, ILicenseType, IUserLicense } from 'types/UserLicense';

interface UpgradeLicenseProps {
	userLicense?: IUserLicense;
	onCancelUpgrade: () => void;
}

interface ILicenseUpgradeOptions {
	type: string;
	description: string;
	items: {
		id: number;
		label: string;
	}[];
	buttonType: string;
	buttonText: string;
	buttonIcon: string;
}

const accountLicensess: IAccountLicense[] = [
	{
		id: 1,
		account: 'Regular',
		license: 'Basic',
		period: 'MONTHLY_1',
		price: 0,
		price_label: '',
		stripe_price_id: '',
		duration_in_days: 0
	},
	{
		id: 2,
		account: 'Regular',
		license: 'Standard',
		period: 'YEARLY_1',
		price: 499,
		price_label: '',
		stripe_price_id: '',
		duration_in_days: 0
	},
	{
		id: 3,
		account: 'Regular',
		license: 'Standard',
		period: 'YEARLY_3',
		price: 899,
		price_label: '',
		stripe_price_id: '',
		duration_in_days: 0
	},
	{
		id: 4,
		account: 'Regular',
		license: 'Advanced',
		period: 'YEARLY_1',
		price: 599,
		price_label: '',
		stripe_price_id: '',
		duration_in_days: 0
	},
	{
		id: 5,
		account: 'Regular',
		license: 'Advanced',
		period: 'YEARLY_3',
		price: 1199,
		price_label: '',
		stripe_price_id: '',
		duration_in_days: 0
	},
	{
		id: 6,
		account: 'Academic',
		license: 'Basic',
		period: 'MONTHLY_1',
		price: 0,
		price_label: '',
		stripe_price_id: '',
		duration_in_days: 0
	},
	{
		id: 7,
		account: 'Academic',
		license: 'Standard',
		period: 'YEARLY_1',
		price: 299,
		price_label: '',
		stripe_price_id: '',
		duration_in_days: 0
	},
	{
		id: 8,
		account: 'Academic',
		license: 'Standard',
		period: 'YEARLY_3',
		price: 599,
		price_label: '',
		stripe_price_id: '',
		duration_in_days: 0
	},
	{
		id: 9,
		account: 'Academic',
		license: 'Advanced',
		period: 'YEARLY_1',
		price: 399,
		price_label: '',
		stripe_price_id: '',
		duration_in_days: 0
	},
	{
		id: 10,
		account: 'Academic',
		license: 'Advanced',
		period: 'YEARLY_3',
		price: 799,
		price_label: '',
		stripe_price_id: '',
		duration_in_days: 0
	},
];

const UpgradeLicense: React.FC<UpgradeLicenseProps> = ({ userLicense,onCancelUpgrade }) => {
	const router = useRouter();
	const [generateCustomCheckout, { data, isSuccess }] =
		useGenerateCustomCheckoutMutation();
	const [expiryDate, setExpiryDate] = useState<string>('');
	const accountType = userLicense?.account_license.account;
	const licenseType = userLicense?.account_license.license;
	const [selectedLicense, setSelectedLicense] = useState<ILicenseType | null>(
		null
	);
	const [selectedDurationIndex, setSelectedDurationIndex] = useState<
		number | null
	>(null);
	const [userCredit, setUserCredit] = useState(0);
	const [userDebit, setUserDebit] = useState(0);
	const [totalPrice, setTotalPrice] = useState(0);
	const [grandTotalPrice, setGrandTotalPrice] = useState(0);
	const [selectedAccountId, setSelectedAccountId] = useState<number | null>(
		null
	);
	const [selectedPrice, setSelectedPrice] = useState(0);
	const [licenseDaysRemaining, setLicenseDaysRemaining] = useState(0);
	const [licensePercentageRemaining, setLicensePercentageRemaining] =
		useState(0);

	const {data:priceData,isSuccess: getPricesSuccess } = useGetPricesQuery();

	const [accountLicenses,setAccountLicenses] = useState<IAccountLicense[]>([]);

	useEffect(()=>{
		setAccountLicenses(mapPriceId());
	},[priceData])
	
	const mapPriceId = () => {
		if(!getPricesSuccess)return [];
		const license = { name: '', duration: 0, account_license: 1 ,stripe_price_id: '',price: 0};
	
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
	
		const licenses = [
			regularStandardLicenseOneYear,
			regularStandardLicenseThreeYears,
			regularAdvancedLicenseOneYear,
			regularAdvancedLicenseThreeYears,
		
			academicStandardLicenseOneYear,
			academicStandardLicenseThreeYears,
			academicAdvancedLicenseOneYear,
			academicAdvancedLicenseThreeYears,
		]

		return licenses;
	};

	const licenseUpgradeOptions: ILicenseUpgradeOptions[] = [
		{
			type: 'Standard',
			description: '',
			items: [
				{ id: 1, label: 'Unlimited number of designs' },
				{ id: 2, label: 'Orthogonal designs' },
				{ id: 3, label: 'Efficient with local priors' },
				{ id: 4, label: 'User-specified constraints' },
			],
			buttonType: 'primary',
			buttonText: 'SELECT',
			buttonIcon: 'next',
		},
		{
			type: 'Advanced',
			description: 'All Standard features, plus',
			items: [
				{ id: 1, label: 'Efficient with bayesian priors' },
				{ id: 2, label: 'Advanced designs' },
				{ id: 3, label: 'Parallel design search' },
			],
			buttonType: 'primary',
			buttonText: 'SELECT',
			buttonIcon: 'next',
		},
	];

	const durationCards = [
		{
			duration: 'No change',
			description: 'Keep current duration',
			buttonText: 'Select',
		},
		{
			duration: '+ Add 1 year',
			description: 'Add time in addition to the current duration.',
			buttonText: 'Select',
		},
		{
			duration: '+ Add 3 years',
			description: 'Add time in addition to the current duration.',
			buttonText: 'Select',
			discount: 'Discount',
		},
	];

	useEffect(() => {
		calculateUserCredit();
		// eslint-disable-next-line
	}, [accountLicenses]);

	const handleLicenseTypeClick = (license: ILicenseType) => {
		// We cannot yet set any prices here
		setSelectedDurationIndex(null);
		// The most we can do is set the selected license
		// Standard or Advanced
		setSelectedLicense(license);

		// Prices are not yet determined
		setTotalPrice(0);
		setGrandTotalPrice(0);
		setUserDebit(0);
	};

	useEffect(() => {
		if (selectedDurationIndex !== null) {
			// Once the duration is selected, then we can calculate the
			// Upgrade Price.
			calculateUpgradePrice(selectedDurationIndex);
		}
		// eslint-disable-next-line
	}, [selectedDurationIndex]);

	const calculateUpgradePrice = (index: number) => {
		const selectedDuration =
			index === 0 ? 'UNCHANGED' : index === 1 ? 'YEARLY_1' : 'YEARLY_3';

		// We know :
		// Selected License: 'Regular/Advanced'
		// accountType: 'Regular' | 'Academic' | 'Classroom'
		// period: 'YEARLY_1/YEARLY_3'
		let selectedAccount = accountLicenses.find(
			(accLic) =>
				accLic.license === selectedLicense 
			&& accLic.account === accountType 
			&& accLic.period===selectedDuration
		);

		// If the current license is expired, we do not need to calculate anything
		const date1 =new Date(userLicense!.expiry_date);
		const date2 = new Date();

		if(date1<date2 && selectedDuration!=='UNCHANGED'){
			setSelectedAccountId(selectedAccount?.id || null);
			setSelectedPrice(selectedAccount!.price);
			setTotalPrice(Number(selectedAccount?.price.toFixed(2)));

			setGrandTotalPrice(
				Number(((userLicense?.quantity || 1) * selectedAccount!.price).toFixed(2))
			);
			return;
		}

		// IF no duration is selected
		selectedAccount = accountLicenses.find(
			(accLic) =>
				accLic.license === selectedLicense 
			&& accLic.account === accountType 
		);

		// If the license has not expired and the duration is set to the
		// same
		if (selectedDuration === 'UNCHANGED') {
			setSelectedAccountId(selectedAccount?.id || null);

			const price = selectedAccount?.price || 0;
			setSelectedPrice(price);

			const dailyNewPrice =
				price / selectedAccount!.duration_in_days;
			const debit = dailyNewPrice * licenseDaysRemaining;
			setUserDebit(Number(debit.toFixed(2)));

			const totalPrice = debit - userCredit;
			setTotalPrice(Number(totalPrice.toFixed(2)));
			setGrandTotalPrice(
				Number(((userLicense?.quantity || 1) * totalPrice).toFixed(2))
			);
		} else {

			// IF duration is selected
			selectedAccount = accountLicenses.find(
				(accLic) =>
					accLic.license === selectedLicense 
				&& accLic.account === accountType 
				&& accLic.period === selectedDuration
			);

			// Calcuate the difference and provide a discount.
			setSelectedAccountId(selectedAccount?.id || null);

			if (selectedAccount?.price) {
				setSelectedPrice(selectedAccount.price);
				const dailyNewPrice =
					selectedAccount.price / selectedAccount!.duration_in_days;
				const debit = dailyNewPrice * licenseDaysRemaining;
				setUserDebit(Number(debit.toFixed(2)));

				if (licenseType !== selectedAccount?.license) {
					if (licenseDaysRemaining) {
						const newLicenseAmountOfDays =
							selectedDurationIndex === 0
								? 0
								: selectedDurationIndex === 1
								? 365
								: 365 * 3;
						const debit =
							(selectedAccount.price / newLicenseAmountOfDays) *
							licenseDaysRemaining;

						setUserDebit(Number(debit.toFixed(2)));
					}
					const totalPrice = selectedAccount.price - userCredit + debit;
					setTotalPrice(Number(totalPrice.toFixed(2)));
					setGrandTotalPrice(
						Number(((userLicense?.quantity || 1) * totalPrice).toFixed(2))
					);
				} else {
					setUserCredit(0);
					setUserDebit(0);
					setTotalPrice(Number(selectedAccount.price.toFixed(2)));
					setGrandTotalPrice(
						Number(
							((userLicense?.quantity || 1) * selectedAccount.price).toFixed(2)
						)
					);
				}
			}
		}
	};

	useEffect(() => {
		if (selectedLicense === licenseType) {
			setUserCredit(0);
			setUserDebit(0);
		} else {
			const currentAcc = accountLicenses.find(
				(accLic) =>
					accLic.account === userLicense?.account_license.account &&
					accLic.license === userLicense?.account_license.license
			);
			const curPrice = currentAcc?.price;
			if (curPrice) {
				const credit = (licensePercentageRemaining * curPrice) / 100;
				setUserCredit(Number(credit.toFixed(2)));
			}
		}
		// eslint-disable-next-line
	}, [selectedLicense]);

	const handleDurationClick = async (index: number) => {
		await setSelectedDurationIndex(index);

		const expiryDate = new Date(
			userLicense?.expiry_date || new Date().getTime()
		);
		if (index === 1) {
			expiryDate.setFullYear(expiryDate.getFullYear() + 1);
		}

		if (index === 2) {
			expiryDate.setFullYear(expiryDate.getFullYear() + 3);
		}

		setExpiryDate(
			expiryDate.toLocaleDateString('en-AU', {
				day: '2-digit',
				month: 'short',
				year: 'numeric',
			})
		);
	};

	const calculateUserCredit = () => {
		if (licenseType !== 'Basic') {
			const expiryDate = new Date(
				userLicense?.expiry_date || new Date().getTime()
			);
			const today = new Date();
			const timeDifference = expiryDate.getTime() - today.getTime();
			const remainingDays = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
			const currentAcc = accountLicenses.find(
				(accLic) =>
					accLic.account === userLicense?.account_license.account &&
					accLic.license === userLicense?.account_license.license &&
					accLic.period === userLicense?.account_license.period
			);

			const totalCurrentDays =
				currentAcc?.period === 'YEARLY_1' ? 365 : 365 * 3;
			const percentageRemaining = Math.floor(
				(remainingDays / totalCurrentDays) * 100
			);
			setLicenseDaysRemaining(remainingDays);
			setLicensePercentageRemaining(percentageRemaining);

			const currentPrice = currentAcc?.price;

			if (currentPrice) {
				const credit = (percentageRemaining * currentPrice) / 100;
				setUserCredit(Number(credit.toFixed(2)));
			}
		}
	};

	const handleCheckoutClick = () => {
		if (!selectedAccountId || !userLicense) return;

		generateCustomCheckout({
			productName: selectedLicense as ILicenseType,
			price: totalPrice * 100, //cents
			email: userLicense.admin.email,
			quantity: 1,
			duration:
				selectedDurationIndex === 0
					? 'CURRENT'
					: selectedDurationIndex === 1
					? 'YEARLY_1'
					: 'YEARLY_3',
			userlicenseId: userLicense.id,
			accountLicenseId: selectedAccountId,
			description: `Upgrade to ${selectedLicense} for the duration of the current license ${
				selectedDurationIndex === 1
					? '+ 1 year.'
					: selectedDurationIndex === 2
					? '+ 3 years.'
					: '.'
			}`,
		});
	};

	const getLicensePrice = (license: ILicenseUpgradeOptions) => {
		const price = accountLicenses.find((accLicense) => {
			return (
				accLicense.account === userLicense?.account_license.account &&
				accLicense.license === license.type
			); //adv
		})?.price;
		return price;
	};

	const transformPeriod = (value: string) => {
		let string = '';
		switch (value) {
			case 'MONTHLY_1':
				string = '';
				break;
			case 'YEARLY_1':
				string = 'for 1 year.';
				break;
			case 'YEARLY_3':
				string = 'for 3 years';
				break;
			default:
				break;
		}
		return string;
	};

	const getLicensePeriod = (licenseType: string) => {
		const period = accountLicenses.find((accLicense) => {
			return (
				accLicense.account === userLicense?.account_license.account &&
				accLicense.license === licenseType
			); //adv
		})?.period;
		if (period) {
			return transformPeriod(period);
		}
	};

	useEffect(() => {
		if (isSuccess && data) {
			router.push(data.url);
		}
		// eslint-disable-next-line
	}, [data, isSuccess]);
	


	const isExpired = () =>{
		const date1 =new Date(userLicense!.expiry_date);
		const date2 = new Date();

		if(date1<date2 ){
			return true;
		}
		return false;
	}

	return (
		<div className="max-w-[830px] m-auto">
			<section>
				<Text
					className="w-full text-left font-inter font-thin tracking-normal !text-lg my-6 uppercase"
					color="text-gray-900"
				>
					Upgrade type to
				</Text>
				<div className="grid grid-cols-3 gap-4">
					{licenseUpgradeOptions
						.filter((lic) => {
							if (
								userLicense?.account_license.license === 'Advanced' &&
								lic.type === 'Advanced'
							) {
								return lic;
							} else if (userLicense?.account_license.license !== 'Advanced') {
								return lic;
							}
						})
						.map((license) => {
							return (
								<LicenseTypeCard
									key={license.type}
									type={license.type}
									items={license.items}
									description={license.description}
									buttonType={'primary'}
									buttonText={
										userLicense?.account_license.license === license.type
											? 'KEEP CURRENT'
											: license.buttonText
									}
									buttonIcon={'next'}
									price={getLicensePrice(license)}
									period={getLicensePeriod(license.type)}
									minHeight={false}
									onButtonClick={() =>
										handleLicenseTypeClick(license.type as ILicenseType)
									}
									isSelected={selectedLicense === license.type}
								/>
							);
						})}
				</div>
				<p className="text-sm font-thin">
					*A partial refund of your existing licence is given when upgrading, and a discount is applied for a 3-year extension. The purchase price will be calculated and shown after you have made the selections.
				</p>
			</section>
			{selectedLicense !== null && (
				<section>
					<Text
						className="w-full text-left font-inter font-thin tracking-normal !text-lg my-6 uppercase"
						color="text-gray-900"
					>
						Add duration
					</Text>
					<div className="grid grid-cols-3 gap-4">
						{durationCards.map((card, index) => (
							<DurationCard
								key={index}
								duration={card.duration}
								description={card.description}
								buttonText={card.buttonText}
								discount={card.discount || ''}
								isSelected={selectedDurationIndex === index}
								onButtonClick={() => {
									handleDurationClick(index);
								}}
								isDisabled={
									(isExpired() && index ===0) ||
									(licenseType === 'Basic' && index === 0) ||
									(licenseType === selectedLicense && index === 0)
								}
							/>
						))}
					</div>
				</section>
			)}
			{selectedLicense !== null && selectedDurationIndex !== null && (
				<section>
					<Text
						className="w-full text-left font-inter font-thin tracking-normal !text-lg my-6 uppercase"
						color="text-gray-900"
					>
						SUMMARY
					</Text>
					<div
						className={`m-auto p-4 bg-white rounded-md shadow-lg max-w-[830px] overflow-auto`}
					>
						<div
							className={`grid gap-2 grid-cols-[40px_repeat(4,minmax(90px,130px))_220px_40px]`}
						>
							<>
								<Text type="bold" className="pl-2 text-sm" color="gray-1000">
									Qty
								</Text>
								<Text type="bold" className="pl-2 text-sm" color="gray-1000">
									Current
								</Text>
								<Text type="bold" className="pl-2 text-sm" color="gray-1000">
									New
								</Text>
								<Text type="bold" className="pl-2 text-sm" color="gray-1000">
									Duration
								</Text>
								<Text type="bold" className="pl-2 text-sm" color="gray-1000">
									Expires on
								</Text>
								<Text type="bold" className="pl-2 text-sm" color="gray-1000">
									Price
								</Text>
								<span></span>
							</>
							<div className="border border-solid flex items-center justify-center h-full border-primary-250 bg-[#F9F9FA] p-2">
								<Text className="text-sm">{userLicense?.quantity || 1}</Text>
							</div>
							<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
								<Text className="overflow-hidden text-sm text-ellipsis">
									{userLicense?.account_license.license}
								</Text>
							</div>
							<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
								<Text className="overflow-hidden text-sm text-ellipsis">
									{selectedLicense}
								</Text>
							</div>
							<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
								<Text className="overflow-hidden text-sm text-ellipsis">
									{selectedDurationIndex === 0
										? 'Unchanged'
										: selectedDurationIndex === 1
										? '+ 1 year'
										: '+ 3 years'}
								</Text>
							</div>
							<div
								className={`flex items-center justify-center border border-solid bg-[#F9F9FA] p-2`}
							>
								<Text className="overflow-hidden text-sm text-ellipsis">
									{expiryDate}
								</Text>
							</div>
							<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
								<Text className="overflow-hidden text-sm text-ellipsis">
									$USD {totalPrice}
									{selectedDurationIndex === 2 && (
										<span className="ml-1 text-blue">Discount</span>
									)}
								</Text>
							</div>
							<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
								<ButtonWithIcon
									title=""
									type="tertiary"
									icon={TrashIcon}
									onClick={() => {
										setSelectedAccountId(null);
										setSelectedPrice(0);
										setTotalPrice(0);
										setSelectedLicense(null);
										setSelectedDurationIndex(null);
									}}
									className="flex items-center"
								/>
							</div>
						</div>
					</div>
					<div
						className={`mt-10 mx-auto p-4 bg-white rounded-md shadow-lg w-[400px]`}
					>
						{userDebit > 0 && (
							<div className="flex justify-between">
								<Text className="mt-1 text-sm basis-2/3">
									Charge for {selectedLicense} license for{' '}
									{licenseDaysRemaining} days remaining on existing license:
								</Text>
								<Text className="mt-1 text-sm" color="text-black">
									US$ {userDebit.toFixed(2)}
								</Text>
							</div>
						)}
						{userCredit > 0 && (
							<>
								{' '}
								<Divider className="m-4" />
								<div className="flex justify-between">
									<Text className="mt-1 text-sm basis-2/3">
										Credit for {userLicense?.account_license.license} licence
										for {licenseDaysRemaining} days remaining on existing
										licence:
									</Text>
									<Text className="mt-1 text-sm" color="text-black">
										-US$ {userCredit.toFixed(2)}
									</Text>
								</div>
							</>
						)}
						{selectedDurationIndex > 0 && (
							<>
								<Divider className="m-4" />

								<div className="flex justify-between">
									<Text className="mt-1 text-sm basis-2/3">
										Charge for {selectedLicense} licence for{' '}
										{selectedDurationIndex === 1 ? '1 year' : '3 years'} added
										duration:
									</Text>
									<Text className="mt-1 text-sm" color="text-black">
										US$ {selectedPrice.toFixed(2)}
									</Text>
								</div>
							</>
						)}

						<Divider className="m-4" />
						<div className="flex justify-between">
							<Text>Total:</Text>
							<Text className="font-bold" color="text-black">
								{userLicense?.quantity || 1} x US$ {totalPrice}
							</Text>
						</div>
						<Divider className="m-4" />
						<div className="flex justify-between">
							<Text type="bold">Grand total:</Text>
							<Text type="bold" color="text-black">
								US$ {grandTotalPrice.toLocaleString()}
							</Text>
						</div>
					</div>
					<Button
						type="primary"
						className="mx-auto mt-5 w-[400px]"
						navigate="next"
						onClick={handleCheckoutClick}
					>
						CHECKOUT
					</Button>
					<Button

						type="tertiary"
						className="mx-auto mt-5 "
						
						onClick={onCancelUpgrade}
					>Cancel upgrade</Button>
				</section>
			)}
		</div>
	);
};

export default UpgradeLicense;
