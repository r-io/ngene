import { CheckIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Divider from 'components/atoms/Divider';
import Heading from 'components/atoms/Heading';
import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import IconImage from 'components/molecules/IconImage';
import React, { useEffect, useState } from 'react';
import { useGetUserMutation } from 'redux/api/authAPI';
import {
	useGetBillingAddressMutation,
	useGetUserAddressMutation,
	useUpdateBillingAddressMutation,
} from 'redux/api/invoiceUpdateAPI';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import { loadUser } from 'redux/slices/userSlice';
import { IBillingAddress } from 'types/Auth';

interface IEditBillingAddressDialog {}

const EditLicenseDialog: React.FC<IEditBillingAddressDialog> = ({}) => {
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
	const [line1, setLine1] = useState('');
	const [line2, setLine2] = useState('');
	const [city, setCity] = useState('');
	const [country, setCountry] = useState('');
	const [postal_code, setPostalCode] = useState('');
	const [state, setState] = useState('');

	const [hasAddressChanged, setHasAddressChanged] = useState(false);
	const [isAddressUpdated, setIsAddressUpdated] = useState(false);

	const [
		stripeAddress,
		{ data: stripeAddressData, isSuccess: getStripeAddressIsSuccess },
	] = useGetUserAddressMutation();

	const [address, { data: addressData, isSuccess: getAddressIsSuccess }] =
		useGetBillingAddressMutation();

	const [
		hasAddressUpdated,
		{ data: hasAddressUpdatedData, isSuccess: hasAddressUpdatedIsSuccess },
	] = useUpdateBillingAddressMutation();

	const handleSubmit = async () => {
		await hasAddressUpdated({
			line1: line1,
			line2: line2,
			city: city,
			country: country,
			postal_code: postal_code,
			state: state,
			suburb: '',
		});
	};

	const addressIsEmpty = (address: IBillingAddress | undefined): boolean => {
		console.log(address?.line1);
		console.log(address?.line2);
		console.log(address?.city);
		console.log(address?.country);
		console.log(address?.state);
		console.log(address?.suburb);
		console.log(address?.postal_code);
		if (address === undefined) return true;
		if (
			(address?.line1 === '' ||
				address?.line1 === undefined ||
				address?.line1 === null) &&
			(address?.line2 === '' ||
				address?.line2 === undefined ||
				address?.line2 === null) &&
			(address?.city === '' ||
				address?.city === undefined ||
				address?.city === null) &&
			(address?.country === '' ||
				address?.country === undefined ||
				address?.country === null) &&
			(address?.postal_code === '' ||
				address?.postal_code === undefined ||
				address?.postal_code === null) &&
			(address?.state === '' ||
				address?.state === undefined ||
				address?.state === null)
		) {
			return true;
		}
		return false;
	};

	useEffect(() => {
		if (userData === null) {
			getUser();
			return;
		}
		console.log(userData?.billingAddress || 'No billing address');
	}, [userData]);

	useEffect(() => {
		if (hasAddressUpdatedData) {
			// once the address has been updated, update the button
			setHasAddressChanged(false);
			setIsAddressUpdated(true);
		}
	}, [hasAddressUpdatedData]);

	useEffect(() => {
		if (getAddressIsSuccess == false) {
			address();
			return;
		}

		if (getAddressIsSuccess) {
			setLine1(addressData?.line1 || '');
			setLine2(addressData?.line2 || '');
			setCity(addressData?.city || '');
			setState(addressData?.state || '');
			setCountry(addressData?.country || '');
			setPostalCode(addressData?.postal_code || '');
		}
	}, [getAddressIsSuccess, getStripeAddressIsSuccess]);

	useEffect(() => {
		const isEmpty = addressIsEmpty(addressData!);
		// If local held address is empty
		if (isEmpty && getStripeAddressIsSuccess == false) {
			stripeAddress();
			return;
		}
		if (getStripeAddressIsSuccess && isEmpty) {
			setLine1(stripeAddressData?.line1 || '');
			setLine2(stripeAddressData?.line2 || '');
			setCity(stripeAddressData?.city || '');
			setState(stripeAddressData?.state || '');
			setCountry(stripeAddressData?.country || '');
			setPostalCode(stripeAddressData?.postal_code || '');
		}
	}, [getStripeAddressIsSuccess]);

	return (
		<section className="relative p-2">
			<Heading type="h3" colour="text-black" className="text-center">
				Edit Billing Address
			</Heading>
			<Divider className="my-4 border-t-2 border-primary" />
			<Text
				className="text-left font-inter font-thin tracking-normal !text-xl uppercase my-4"
				color="text-gray-900"
			>
				Address Details
			</Text>

			<>
				<div className="grid items-end grid-cols-2 gap-4">
					<Input
						type="text"
						className="grow"
						value={line1}
						label="Address 1"
						id="address-line-1"
						onChange={(value: string) => {
							setLine1(value);
							setHasAddressChanged(true);
							setIsAddressUpdated(false);
						}}
					/>
					<Input
						type="text"
						className="grow"
						value={line2}
						label="Address 2"
						id="address-line-2"
						onChange={(value: string) => {
							setLine2(value);
							setHasAddressChanged(true);
							setIsAddressUpdated(false);
						}}
					/>
					<Input
						type="text"
						className="grow"
						value={state}
						label="State"
						id="State"
						onChange={(value: string) => {
							setState(value);
							setHasAddressChanged(true);
							setIsAddressUpdated(false);
						}}
					/>
					<Input
						type="text"
						className="grow"
						value={postal_code}
						label="Zip code"
						id="zip-code"
						onChange={(value: string) => {
							setPostalCode(value);
							setHasAddressChanged(true);
							setIsAddressUpdated(false);
						}}
					/>
					<Input
						type="text"
						className="grow"
						value={city}
						label="City"
						id="city"
						onChange={(value: string) => {
							setCity(value);
							setHasAddressChanged(true);
							setIsAddressUpdated(false);
						}}
					/>
					<Input
						type="text"
						className="grow"
						value={country}
						label="Country"
						id="country"
						onChange={(value: string) => {
							setCountry(value);
							setHasAddressChanged(true);
							setIsAddressUpdated(false);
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
						isDisabled={hasAddressChanged === false}
					>
						Apply change
					</Button>

					{isAddressUpdated && (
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

export default EditLicenseDialog;
