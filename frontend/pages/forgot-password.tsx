import 'react-toastify/dist/ReactToastify.css';

import { UserIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Heading from 'components/atoms/Heading';
import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import Layout from 'components/organisms/Layout';
import Link from 'next/link';
import Router from 'next/router';
import LogoNgeneSvg from 'public/logo-ngene.svg';
import React, { useEffect, useState } from 'react';
import { ToastContainer } from 'react-toastify';
import { useForgotPasswordMutation } from 'redux/api/authAPI';
import { useDisplayErrorMessage } from 'utils/useDisplayErrorMessage';

const ForgotPassword = () => {
	const [email, setEmail] = useState('');
	const [isEmailSent, setIsEmailSent] = useState(false);
	const [forgotPassword, { isSuccess, isError, error }] =
		useForgotPasswordMutation();

	useEffect(() => {
		if (isSuccess) {
			setIsEmailSent(true);
		}
	}, [isSuccess]);

	useDisplayErrorMessage(isError, error);

	const onSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		if (email === '') return;

		const payload = {
			email,
		};

		await forgotPassword(payload);
	};

	return (
		<Layout removeProtection>
			<div className="flex flex-col items-center justify-center w-full h-full bg-[#F9FAFB]">
				<form
					className="bg-white h-screen sm:h-auto p-4 sm:p-12 xl:py-24 xl:px-16 max-w-[500px] w-full space-y-8 rounded-md shadow-lg"
					onSubmit={onSubmit}
				>
					<div className="mx-auto w-[200px]">
						<LogoNgeneSvg width={225} height={180} />
					</div>
					{isEmailSent ? (
						<>
							<Text
								color="text-secondary-700"
								display="block"
								className="text-center"
							>
								Check your email <span className="font-bold">{email}</span> and
								follow the instructions
							</Text>
							<Button
								className="w-full font-semibold rounded-full"
								navigate="previous"
								size="lg"
								onClick={() => Router.push('/login')}
							>
								Back To Login
							</Button>
						</>
					) : (
						<>
							<Heading
								type="h1"
								className="w-full text-center"
								colour="text-gray-900"
								fontFamily="font-inter"
								fontWeight="font-medium"
							>
								Reset Password
							</Heading>
							<Input
								label="Email Address"
								id="email"
								type="email"
								placeholder="Enter email"
								value={email}
								onChange={setEmail}
								iconPosition="trailing"
								Icon={UserIcon}
								required
							/>

							<Button
								className="w-full font-semibold rounded-full uppercase"
								size="lg"
								isSubmit
							>
								Send Password Reset Email
							</Button>
						</>
					)}
				</form>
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

export default ForgotPassword;
