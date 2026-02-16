import { InformationCircleIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import Layout from 'components/organisms/Layout';
import { useRouter } from 'next/router';
import React, { useEffect, useRef, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { useRegisterMutation } from 'redux/api/authAPI';
import { useGenerateCheckoutMutation } from 'redux/api/checkoutAPI';
import { useVerifyMutation } from 'redux/api/recaptchaAPI';
import { useCreateLicenseMutation } from 'redux/api/userLicenseAPI';
import { IErrorMessage } from 'types/Auth';

const Register = () => {
	const router = useRouter();
	const [register, { data, isError, error, isSuccess }] = useRegisterMutation();
	const [
		generateCheckout,
		{ data: checkoutData, isSuccess: checkoutIsSuccess },
	] = useGenerateCheckoutMutation();
	const [
		createLicense,
		{
			data: createLicenseData,
			isSuccess: createLicenseIsSuccess,
			isError: createLicenseIsError,
		},
	] = useCreateLicenseMutation();
	const [
		verify,
		{
			data: verifyData,
			isSuccess: isVerifySuccess,
			isError: isVerifyError,
			error: verifyError,
		},
	] = useVerifyMutation();
	const [firstName, setFirstName] = useState('');
	const [firstNameError, setFirstNameError] = useState('');
	const [lastName, setLastName] = useState('');
	const [lastNameError, setLastNameError] = useState('');
	const [email, setEmail] = useState('');
	const [emailError, setEmailError] = useState('');
	const [password, setPassword] = useState('');
	const [passwordError, setpasswordError] = useState(false);
	const [confirmPassword, setConfirmPassword] = useState('');
	const [confirmPasswordError, setConfirmPasswordError] = useState(false);
	const [registerError, setRegisterError] = useState('');
	const { price, quantity, licenseType, accountType, schoolName } =
		router.query;
	const recaptcha = useRef<ReCAPTCHA>(null);

	useEffect(() => {
		if (checkoutIsSuccess && checkoutData) {
			router.push(checkoutData.url);
		}
		// eslint-disable-next-line
	}, [checkoutData, checkoutIsSuccess]);

	useEffect(() => {
		if (createLicenseIsSuccess && createLicenseData) {
			localStorage.removeItem('accessToken');
			router.push('/payment-success');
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
		if (isSuccess && data) {
			localStorage.setItem('accessToken', data.jwt);
			//setRedirect(true);
			if (licenseType === 'basic') {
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
			} else if (price && quantity) {
				generateCheckout({
					priceId: price as string,
					quantity: parseInt(quantity as string),
					email,
					school_name: schoolName ? String(schoolName) : '',
				});
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isSuccess, data]);

	useEffect(() => {
		if ((isError && error) || (isVerifyError && verifyError)) {
			try {
				const errorData = isError ? error : isVerifyError ? verifyError : null;
				if (!errorData) {
					setRegisterError('Something went wrong');
					return;
				}
				if ('error' in errorData) {
					setRegisterError(errorData.error);
					return;
				} else if ('data' in errorData) {
					const errorResponse = errorData.data as IErrorMessage;
					setRegisterError(errorResponse.error.message);
					return;
				}
				setRegisterError('Something went wrong');
			} catch (exception) {
				console.error(exception);
				setRegisterError('Something went wrong');
			}
		}
	}, [isError, error, isVerifyError, verifyError]);

	useEffect(() => {
		if (isVerifySuccess && verifyData) {
			if (!verifyData.success) {
				setRegisterError(
					'Please verify that you are human by completing the recaptcha challenge'
				);
			} else {
				const payload = {
					firstName,
					lastName,
					email,
					username: email,
					password,
				};
				register(payload).catch((e) => console.error(e));
			}
		}
		// eslint-disable-next-line
	}, [isVerifySuccess, verifyData]);

	const isFormInvalid = () => {
		return Boolean(
			firstNameError ||
				lastNameError ||
				emailError ||
				passwordError ||
				confirmPasswordError
		);
	};

	const onSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		if (isFormInvalid()) return;

		const captcha = recaptcha.current?.getValue();
		if (!captcha) {
			setRegisterError(
				'Please verify that you are human by completing the recaptcha'
			);
			return;
		}

		verify({ captcha });
	};

	const validateFirstName = () => {
		if (!firstName.length) {
			setFirstNameError('Please enter a first name');
		} else {
			setFirstNameError('');
		}
	};

	const validateLastName = () => {
		if (!lastName.length) {
			setLastNameError('Please enter a last name');
		} else {
			setLastNameError('');
		}
	};

	const emailIsValid = (email: string) => {
		return /\S+@\S+\.\S+/.test(email);
	};

	const validateEmail = () => {
		if (!email.length) {
			setEmailError('Please enter an email');
		} else if (!emailIsValid(email)) {
			setEmailError('Incorrect email address');
		} else {
			setEmailError('');
		}
	};

	const validatePassword = () => {
		if (
			password.length < 8 ||
			password.search(/\d/) === -1 ||
			password.search(/[a-zA-Z]/) === -1
		) {
			setpasswordError(true);
		} else {
			setpasswordError(false);
		}
	};

	const validateConfirmPassword = () => {
		if (password !== confirmPassword) {
			setConfirmPasswordError(true);
		} else {
			setConfirmPasswordError(false);
		}
	};

	return (
		<Layout removeProtection>
			<div className="flex flex-col items-center pt-12 w-full h-full bg-[#F9FAFB]">
				<section className="max-w-[530px]">
					<Text
						className="w-full text-left font-inter font-thin tracking-normal !text-xl my-6"
						color="text-gray-900"
					>
						ACCOUNT DETAILS
					</Text>
					<Text
						className="w-full my-6 font-thin tracking-normal text-left font-inter"
						color="text-gray-900"
					>
						Please create an account to start using Ngene and/or manage your
						licence(s)
					</Text>
					<form
						className="bg-white h-screen sm:h-auto p-4 sm:px-8 sm:py-8 max-w-[530px] w-full rounded-md shadow-lg"
						onSubmit={onSubmit}
					>
						<div className="grid grid-cols-2 gap-4 mb-4">
							<Input
								id="first-name"
								data-testid="first-name"
								type="text"
								label="First Name"
								value={firstName}
								onChange={setFirstName}
								required
								errorMessage={firstNameError}
								errorWithIcon
								onBlur={validateFirstName}
							/>
							<Input
								id="last-name"
								data-testid="last-name"
								type="text"
								label="Last Name"
								value={lastName}
								onChange={setLastName}
								required
								errorMessage={lastNameError}
								errorWithIcon
								onBlur={validateLastName}
							/>
							<Input
								id="email"
								className="col-span-2"
								data-testid="email"
								type="email"
								label="Email Address"
								value={email}
								onChange={setEmail}
								required
								errorMessage={emailError}
								errorWithIcon
								onBlur={validateEmail}
							/>
							<Input
								type="password"
								id="password"
								label="Password"
								value={password}
								onChange={setPassword}
								required
								passwordHideShow
								onBlur={validatePassword}
							/>
							<Input
								type="password"
								id="password"
								label="Confirm Password"
								value={confirmPassword}
								onChange={setConfirmPassword}
								required
								passwordHideShow
								onBlur={validateConfirmPassword}
							/>
							{confirmPasswordError && (
								<p
									className="flex items-center col-span-2 mt-2 text-sm text-red-600"
									id="email-error"
								>
									<InformationCircleIcon height={16} className="mr-1" />
									Passwords don&apos;t match.
								</p>
							)}
							{passwordError && (
								<p
									className="flex col-span-2 mt-2 text-sm text-red-600 items-top"
									id="email-error"
								>
									<InformationCircleIcon height={16} className="mr-1" />
									Passwords must be 8 characters or more in length, have a
									letter and a number.
								</p>
							)}
							{registerError && (
								<p
									className="flex col-span-2 mt-2 text-sm text-red-600 items-top"
									id="email-error"
								>
									<InformationCircleIcon height={16} className="mr-1" />
									{registerError}
								</p>
							)}
						</div>

						<div className="flex justify-center">
							{/* @ts-ignore */}
							<ReCAPTCHA
								className="mb-2"
								ref={recaptcha}
								sitekey={process.env.GOOGLE_RECAPTCHA_SITE_KEY || ''}
							/>
						</div>
						<Button
							className="font-semibold col-span-auto"
							isSubmit
							navigate="next"
						>
							NEXT
						</Button>
					</form>
				</section>
			</div>
		</Layout>
	);
};

export default Register;
