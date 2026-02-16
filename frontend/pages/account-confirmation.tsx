import { InformationCircleIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import Layout from 'components/organisms/Layout';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
	useLoginMutation,
	useUpdateUnregisteredUserMutation,
} from 'redux/api/authAPI';

const ConfirmAccount: NextPage = () => {
	const [password, setPassword] = useState('');
	const [passwordError, setpasswordError] = useState(false);
	const [confirmPassword, setConfirmPassword] = useState('');
	const [confirmPasswordError, setConfirmPasswordError] = useState(false);

	const [
		updateUnregisteredUser,
		{
			data: dataUpdateUnregisteredUser,
			isSuccess: isSuccessUpdateUnregisteredUser,
			error: errorUpdateUnregisteredUser,
			isError: isErrorUpdateUnregisteredUser,
		},
	] = useUpdateUnregisteredUserMutation();
	const [
		login,
		{ data: dataLogin, isSuccess: isSuccessLogin, isError: isErrorLogin },
	] = useLoginMutation();

	const [firstName, setFirstName] = useState('');
	const [lastName, setLastName] = useState('');

	const router = useRouter();
	const { id, code, email } = router.query;

	useEffect(() => {
		if (isErrorUpdateUnregisteredUser && errorUpdateUnregisteredUser) {
			toast.error('Something went wrong', {
				closeOnClick: true,
			});
		}
	}, [errorUpdateUnregisteredUser, isErrorUpdateUnregisteredUser]);

	useEffect(() => {
		if (isSuccessUpdateUnregisteredUser && dataUpdateUnregisteredUser) {
			const payload = {
				identifier: String(email),
				password,
			};

			login(payload);
		}
		//@ts-ignore
	}, [isSuccessUpdateUnregisteredUser, dataUpdateUnregisteredUser]);

	useEffect(() => {
		if (isErrorLogin) {
			router.push('/login');
		}
	}, [isErrorLogin]);

	useEffect(() => {
		if (dataLogin && isSuccessLogin) {
			localStorage.setItem('accessToken', dataLogin.jwt);
			router.push('/dashboard');
		}
		//@ts-ignore
	}, [dataLogin, isSuccessLogin]);

	const validatePassword = () => {
		if (
			password.length < 8 ||
			password.search(/\d/) === -1 ||
			password.search(/[a-zA-Z]/) === -1
		) {
			setpasswordError(true);
			return true;
		} else {
			setpasswordError(false);
			return false;
		}
	};

	const validateConfirmPassword = () => {
		if (password !== confirmPassword) {
			setConfirmPasswordError(true);
		} else {
			setConfirmPasswordError(false);
		}
	};

	const removeTrailingSlash = (value: string) => {
		if (value.charAt(value.length - 1) === '/') {
			return value.slice(0, -1);
		} else {
			return value;
		}
	};

	const onSubmit = async (event: React.FormEvent) => {
		event.preventDefault();

		if (passwordError) return;

		const payload: {
			id: number;
			confirmed: boolean;
			firstName: string;
			lastName: string;
			resetPasswordToken: string;
			password: string;
		} = {
			id: Number(id),
			confirmed: true,
			firstName,
			lastName,
			password,
			resetPasswordToken: removeTrailingSlash(String(code)),
		};
		await updateUnregisteredUser(payload);
	};
	return (
		<Layout projectName="" removeProtection>
			<div className="flex flex-col items-center p-2 pt-12 w-full h-full bg-[#F9FAFB]">
				<section className="max-w-[530px]">
					<Text
						className="w-full text-left font-inter font-thin tracking-normal !text-xl my-6"
						color="text-gray-900"
					>
						ACCOUNT DETAILS
					</Text>
					<form
						className="bg-white h-auto p-4 sm:px-8 sm:py-8 max-w-[530px] w-full rounded-md shadow-lg"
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
							/>
							<Input
								id="last-name"
								data-testid="last-name"
								type="text"
								label="Last Name"
								value={lastName}
								onChange={setLastName}
								required
							/>
							<Input
								id="email"
								className="col-span-2"
								data-testid="email"
								type="email"
								label="Email Address"
								value={removeTrailingSlash(String(email))}
								isDisabled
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
						</div>
						<Button
							className="font-semibold col-span-auto"
							isSubmit
							navigate="next"
						>
							CONFIRM
						</Button>
					</form>
				</section>
			</div>
		</Layout>
	);
};

export default ConfirmAccount;
