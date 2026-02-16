import { CheckIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import CheckBox from 'components/atoms/CheckBox/CheckBox';
import Divider from 'components/atoms/Divider';
import Heading from 'components/atoms/Heading';
import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import IconImage from 'components/molecules/IconImage';
import React, { useEffect, useState } from 'react';
import { useGetUserMutation } from 'redux/api/authAPI';
import {
	useGetBillingDetailsMutation,
	useGetBusinessDetailsMutation,
	useUpdateBillingDetailsMutation,
	useUpdateBusinessDetailsMutation,
} from 'redux/api/invoiceUpdateAPI';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import { loadUser } from 'redux/slices/userSlice';
import { IBillingDetails } from 'types/Auth';

interface IEditBillingBusinessDetailsDialog {}

const EditBillingBusinessDetailsDialog: React.FC<
	IEditBillingBusinessDetailsDialog
> = ({}) => {
	const activeUser = useAppSelector((state) => state.user);
	const dispatch = useAppDispatch();
	const [getUser, { data: userData, isSuccess: userIsSuccess }] =
		useGetUserMutation();

	useEffect(() => {
		if (userIsSuccess && userData) {
			dispatch(loadUser(userData));
		}
	}, [userIsSuccess, userData]);

	// Input variables
	const [businessName, setBusinessName] = useState('');
	const [businessNumber, setBusinesssNumber] = useState('');
	const [purchaseAsBusiness, setPurchaseAsBusiness] = useState(false);

	const [isChecked, setIsChecked] = useState(false);

	const [haveDetailsChanged, setHaveDetailsChanged] = useState(false);
	const [areDetailsUpdated, setAreDetailsUpdated] = useState(false);

	// Function to fetch the business details from stripe
	const [
		stripeBusinessDetails,
		{
			data: stripeBusinessDetailsData,
			isSuccess: getStripeBusinessDetailsIsSuccess,
		},
	] = useGetBusinessDetailsMutation();

	const [
		stripeUpdateBusinessDetails,
		{
			data: updateStripeBusinessDetailsData,
			isSuccess: updateStripeBusinessDetailsIsSuccess,
		},
	] = useUpdateBusinessDetailsMutation();

	// Function to fetch the business details from strapi
	const [
		billingDetails,
		{ data: billingDetailsData, isSuccess: getBillingDetailsIsSuccess },
	] = useGetBillingDetailsMutation();

	//Update strapi
	const [
		haveBillingDetailsUpdated,
		{ data: haveBusinessDetailsData, isSuccess: haveBillingDetailsIsSuccess },
	] = useUpdateBillingDetailsMutation();

	// Check if the text input has been updated and if so
	// submit the change
	const handleSubmit = async () => {
		await haveBillingDetailsUpdated({
			business_name: businessName,
			business_number: businessNumber,
			purchasing_as_business: purchaseAsBusiness,
		});
	};

	const businessDetailsAreEmpty = (
		billingDetails: IBillingDetails | undefined
	): boolean => {
		console.log(billingDetails?.business_name);
		console.log(billingDetails?.business_number);
		console.log(billingDetails?.purchasing_as_business);
		if (billingDetails === undefined) return true;
		if (
			(billingDetails?.business_name === '' ||
				billingDetails?.business_name === undefined ||
				billingDetails?.business_name === null) &&
			(billingDetails?.business_number === '' ||
				billingDetails?.business_number === undefined ||
				billingDetails?.business_number === null) &&
			(billingDetails?.purchasing_as_business === false ||
				billingDetails?.purchasing_as_business === undefined ||
				billingDetails?.purchasing_as_business === null)
		) {
			return true;
		}
		return false;
	};

	// Load the user and check if they have billing details in strapi
	useEffect(() => {
		if (userData === null) {
			getUser();
			return;
		}
		console.log(userData?.billingDetails || 'No billing details');
	}, [userData]);

	useEffect(() => {
		if (haveDetailsChanged) {
			// once the address has been updated, update the button
			setHaveDetailsChanged(false);
			setAreDetailsUpdated(true);
		}
	}, [haveBusinessDetailsData]);

	// On success update the text fields
	useEffect(() => {
		// If stripe does not have details try load strapi details
		if (
			getStripeBusinessDetailsIsSuccess == false &&
			getBillingDetailsIsSuccess == false
		) {
			// check strapi
			billingDetails();
			return;
		}

		// If strapi contains billing details display those values rather
		// than the stripe ones.
		if (getBillingDetailsIsSuccess) {
			setBusinessName(billingDetailsData?.business_name || '');
			setBusinesssNumber(billingDetailsData?.business_number || '');
			setPurchaseAsBusiness(billingDetailsData?.purchasing_as_business!);
			setIsChecked(billingDetailsData?.purchasing_as_business!);
		}
	}, [getBillingDetailsIsSuccess, getStripeBusinessDetailsIsSuccess]);

	useEffect(() => {
		// If the text fields are empty
		const isEmpty = businessDetailsAreEmpty(
			{
				business_name: businessName,
				business_number: businessNumber,
				purchasing_as_business: isChecked,
			}!
		);

		// If stripe details have not been requested fetch them
		if (isEmpty && getStripeBusinessDetailsIsSuccess == false) {
			stripeBusinessDetails();
			return;
		}

		// If stripe details are fetched successfully update the text fields
		if (getStripeBusinessDetailsIsSuccess && isEmpty) {
			setBusinessName(stripeBusinessDetailsData?.business_name || '');
			setBusinesssNumber(stripeBusinessDetailsData?.business_number || '');
			setPurchaseAsBusiness(stripeBusinessDetailsData?.purchasing_as_business!);
			setIsChecked(stripeBusinessDetailsData?.purchasing_as_business!);
		}
	}, [getStripeBusinessDetailsIsSuccess]);

	return (
		<section className="relative p-2">
			<Heading type="h3" colour="text-black" className="text-center">
				Edit Business Details
			</Heading>
			<Divider className="my-4 border-t-2 border-primary" />
			<Text
				className="text-left font-inter font-thin tracking-normal !text-xl uppercase my-4"
				color="text-gray-900"
			>
				Business Details
			</Text>

			<>
				<div className="grid items-end grid-cols-2 gap-4">
					<Input
						type="text"
						className="grow"
						value={businessName}
						label="Business Name"
						id="business-name"
						onChange={(value: string) => {
							setBusinessName(value);
							setHaveDetailsChanged(true);
							setAreDetailsUpdated(false);
						}}
					/>
					<Input
						type="text"
						className="grow"
						value={businessNumber}
						label="Business Identification Number"
						id="business-number"
						onChange={(value: string) => {
							setBusinesssNumber(value);
							setHaveDetailsChanged(true);
							setAreDetailsUpdated(false);
						}}
					/>
					<CheckBox
						item={{
							id: 1,
							title: 'Purchasing as a business',
							checked: isChecked,
						}}
						onChange={() => {
							setIsChecked((prevState) => !prevState);
							setPurchaseAsBusiness((prevState) => !prevState);
							setHaveDetailsChanged(true);
							setAreDetailsUpdated(false);
						}}
					/>
				</div>
			</>
			<Divider className="my-6 border-2" />

			<div className="flex items-start justify-between mt-8">
				<div className="flex flex-col">
					<Button
						className="font-bold tracking-normal uppercase font-inter"
						onClick={handleSubmit}
						isDisabled={haveDetailsChanged === false}
					>
						Apply change
					</Button>

					{areDetailsUpdated && (
						<div className="flex gap-1 mt-2">
							<IconImage
								icon={CheckIcon}
								iconSize={18}
								className="stroke-[3] stroke-blue"
							/>
							<Text color="text-blue">Address successfully assigned</Text>
						</div>
					)}
				</div>
			</div>
		</section>
	);
};

export default EditBillingBusinessDetailsDialog;
