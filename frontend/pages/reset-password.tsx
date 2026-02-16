import 'react-toastify/dist/ReactToastify.css';

import {
	ExclamationTriangleIcon,
	LockClosedIcon,
} from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Heading from 'components/atoms/Heading';
import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import Layout from 'components/organisms/Layout';
import Link from 'next/link';
import Router, { useRouter } from 'next/router';
import LogoNgeneSvg from 'public/logo-ngene.svg';
import React, { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import { useResetPasswordMutation } from 'redux/api/authAPI';
import { IResetPasswordPayload } from 'types/Auth';

const ResetPassword = () => {
	const [password, setPassword] = useState('');
	const [newPassword, setNewPassword] = useState('');
	const [isPasswordMatch, setIsPasswordMatch] = useState(false);
	const [isPasswordWeak, setIsPasswordWeak] = useState(false);
	const [resetPassword, { isError, error, isSuccess }] =
		useResetPasswordMutation();

	const [passwordResetSuccesful, setPasswordResetSuccessful] = useState(false);	

	const router = useRouter();
	const query = router.query?.code as string;

	const validatePassword = (password: string) => {
		//checks for at least 1 letter (lowercase), 1 number, and length of 8 (min)
		const check = /(?=.*[a-z])(?=.*[0-9])(?=.{8,})/;
		return check.test(password);
	};

	function timeout(delay: number) {
    return new Promise( res => setTimeout(res, delay) );
	}

	useEffect(() => {
		if (isSuccess) {
			toast.success('Password has been reset', {
				closeOnClick: true,
			});
			setPasswordResetSuccessful(true);
		}
	}, [isSuccess]);

	useEffect(() => {
		if(isSuccess){
			setPasswordResetSuccessful(true)
			const timeout = setTimeout(() => {
				Router.push('/login');
			}, 5000)

			return () => clearTimeout(timeout)
		}
	},[isSuccess])

	useEffect(() => {
		if (isError && error) {
			toast.error('Something went wrong', {
				closeOnClick: true,
			});
		}
	}, [isError, error]);

	const onSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		setIsPasswordWeak(!validatePassword(password));
		setIsPasswordMatch(password !== newPassword);

		if (!validatePassword(password) || password !== newPassword) return;

		const payload: IResetPasswordPayload = {
			code: query,
			password,
			passwordConfirmation: newPassword,
		};

		await resetPassword(payload);
	};

	return (
		<Layout removeProtection>
			<div className="flex flex-col items-center justify-center w-full h-full bg-[#F9FAFB]">
				<div className="bg-white h-screen sm:h-auto p-4 sm:p-12 xl:px-24 xl:py-16 max-w-[500px] w-full rounded-md shadow-lg">
					<form onSubmit={onSubmit}>
						<div className="mx-auto w-[200px]">
							<LogoNgeneSvg width={225} height={180} />
						</div>
						<Heading
							type="h1"
							className="w-full text-center"
							colour="text-gray-900"
							fontFamily="font-inter"
							fontWeight="font-medium"
						>
							Set New Password
						</Heading>

						<Input
							label="New Password"
							type="password"
							id="password"
							placeholder="Enter password"
							value={password}
							onChange={setPassword}
							iconPosition="trailing"
							Icon={LockClosedIcon}
							className="my-8"
						/>
						<Input
							label="Confirm New Password"
							type="password"
							id="new_password"
							placeholder="Confirm password"
							value={newPassword}
							onChange={setNewPassword}
							iconPosition="trailing"
							Icon={LockClosedIcon}
							className="mt-8"
						/>
						{isPasswordMatch && (
							<div className="flex flex-row items-center my-2">
								<ExclamationTriangleIcon
									className="mr-2 text-red-500"
									height={18}
									width={18}
									strokeWidth={2.5}
								/>
								<Text color="text-red-500 text-sm" type="bold">
									Passwords don&apos;t match
								</Text>
							</div>
						)}
						{isPasswordWeak && (
							<div className="flex flex-row my-2">
								<div className="pt-2">
									<ExclamationTriangleIcon
										className="mr-2 text-red-500"
										height={18}
										width={18}
										strokeWidth={2.5}
									/>
								</div>

								<Text color="text-red-500 text-sm" type="bold">
									Passwords must be 8 characters or more in length, have a
									letter and a number
								</Text>
							</div>
						)}

						{!passwordResetSuccesful && (
						<Button
							className="w-full my-8 font-semibold uppercase rounded-full"
							size="lg"
							isSubmit
						>
							Update Password
						</Button>
						)}
						
						{passwordResetSuccesful && (
						<Button
							className="w-full my-8 font-semibold uppercase rounded-full"
							size="lg"
							isDisabled={true}
						>
							Update Successful
						</Button>
						)}


						<Button
							className="w-full my-8 font-semibold uppercase rounded-full"
							type="secondary"
							navigate="previous"
							size="lg"
							onClick={() => Router.push('/login')}
						>
							Back To Login
						</Button>
					</form>
				</div>
				<div className="flex justify-center mt-8 space-x-4">
					<Link href={'/privacy-policy'} className="inline">
						<div className="ml-1 cursor-pointer">
							<span className="contents font-[12px] text-primary">
								Privacy Policy
							</span>
						</div>
					</Link>
					<Link href={'/view-terms-and-conditions'} className="inline">
						<div className="ml-1 cursor-pointer">
							<span className="contents font-[12px] text-primary">
								Terms &amp; Conditions
							</span>
						</div>
					</Link>
				</div>
				<ToastContainer />
			</div>
		</Layout>
	);
};

export default ResetPassword;
