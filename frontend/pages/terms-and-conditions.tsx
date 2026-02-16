import Button from 'components/atoms/Button';
import CheckBox from 'components/atoms/CheckBox';
import { IOption } from 'components/atoms/CheckBox/CheckBox';
import Divider from 'components/atoms/Divider';
import TermsAndConditionsText from 'components/atoms/TermsAndConditions';
import Text from 'components/atoms/Text';
import Layout from 'components/organisms/Layout';
import Router from 'next/router';
import React, { useState } from 'react';

const checkboxItem: IOption = {
	id: 1,
	title: 'I have read and accept the above terms and conditions',
	checked: false,
};

const TermsAndConditions = () => {
	const [termsAccepted, setTermsAccepted] = useState(false);
	const [errorMessage, setErrorMessage] = useState('');

	const handleCheckboxChange = (val: React.ChangeEvent<HTMLInputElement>) => {
		setTermsAccepted(val.target.checked);
		setErrorMessage('');
	};

	const onSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		if (!termsAccepted) return;
		const { price, quantity, licenseType, accountType, schoolName } =
			Router.query;
		let urlString = `accountType=${accountType}`;
		if (licenseType === 'basic') {
			urlString += `&licenseType=basic`;
		} else if (price && quantity) {
			urlString = `&price=${price}&quantity=${quantity}`;
		}
		if (accountType === 'Academic') {
			urlString += `&schoolName=${schoolName}`;
		}
		Router.push(`/register?${urlString}`);
	};
	return (
		<Layout showUsername removeProtection>
			<div className="flex flex-col items-center p-2 pt-12 w-full h-full bg-[#F9FAFB]">
				<div className="max-w-[830px] w-full">
					<Text
						className="w-full text-left font-inter font-extralight tracking-normal !text-xl my-6"
						color="text-gray-900"
					>
						TERMS & CONDITIONS
					</Text>
				</div>
				<section className="max-w-[830px] bg-white p-8">
					<div className="max-h-[430px] overflow-auto coloured-scrollbar text-gray-700 pl-8">
						<div className="px-4">
							<TermsAndConditionsText />
						</div>
					</div>

					<Divider className="my-8 border-gray-200" />
					<form
						className="grid grid-cols-[auto_100px] row-auto"
						onSubmit={onSubmit}
					>
						<CheckBox item={checkboxItem} onChange={handleCheckboxChange} />
						<Button
							className="font-semibold col-span-auto"
							isSubmit
							isDisabled={!termsAccepted}
							navigate="next"
						>
							NEXT
						</Button>
						{!termsAccepted && (
							<p className="flex items-center mt-2 text-sm text-red-600">
								Please read and accept the terms and conditions of use before
								proceeding.
							</p>
						)}
						{errorMessage && (
							<p className="flex items-center mt-2 text-sm text-red-600">
								{errorMessage}
							</p>
						)}
					</form>
				</section>
			</div>
		</Layout>
	);
};

export default TermsAndConditions;
