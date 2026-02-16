import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Heading from 'components/atoms/Heading';
import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import Layout from 'components/organisms/Layout';
import Link from 'next/link';
import Router from 'next/router';
import LogoNgeneSvg from 'public/logo-ngene.svg';
import React, { useEffect, useState } from 'react';
import { useLoginMutation } from 'redux/api/authAPI';
import { useAppDispatch } from 'redux/hooks';
import { loadUser } from 'redux/slices/userSlice';
import { IErrorMessage } from 'types/Auth';

const Login = () => {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [loginError, setError] = useState('');
	const [redirect, setRedirect] = useState(false);
	const [token, setToken] = useState<string | null>(null);
	const [login, { data, isError, error, isSuccess }] = useLoginMutation();
	const dispatch = useAppDispatch();

	useEffect(() => {
		setToken(localStorage.getItem('accessToken'));
	}, []);

	useEffect(() => {
		if (isSuccess && data) {
			dispatch(
				loadUser({
					...data.user,
					hasSeenLicencePage: false,
				})
			);
			localStorage.setItem('accessToken', data.jwt);
			setRedirect(true);
		}
		// eslint-disable-next-line
	}, [isSuccess, data, setRedirect]);

	useEffect(() => {
		if (isError && error) {
			try {
				if ('error' in error) {
					setError(error.error);
					return;
				} else if ('data' in error) {
					const errorResponse = error.data as IErrorMessage;
					setError(errorResponse.error.message);
					return;
				}
				setError('Something went wrong');
			} catch (exception) {
				console.error(exception);
				setError('Something went wrong');
			}
		}
	}, [isError, error]);

	if (redirect || token) {
		Router.push('/dashboard');
		return null;
	}

	const onSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		const payload = {
			identifier: email,
			password,
		};
		login(payload).catch((e) => console.error(e));
	};

	const handleCreateNewAccountClick = () => {
		Router.push('license-options?accountType=Regular');
	};

	return (
		<Layout removeProtection>
			<div className="flex items-center justify-center w-full h-full bg-[#F9FAFB]">
				<div>
					<form
						className="bg-white h-screen sm:h-auto p-4 sm:px-20 sm:py-10 max-w-[530px] w-full rounded-md shadow-lg"
						onSubmit={onSubmit}
					>
						<div className="mx-auto w-[200px]">
							<LogoNgeneSvg width={225} height={180} />
						</div>

						<Heading type={'h1'} className="-mx-12 mb-9" isCentered>
							Sign In
						</Heading>

						<Input
							id="email"
							type="email"
							label="Email Address"
							placeholder="Email Address"
							value={email}
							onChange={setEmail}
							required
						/>

						<Input
							type="password"
							id="password"
							label="Password"
							placeholder="Password"
							value={password}
							onChange={setPassword}
							required
							className="my-5"
						/>

						{loginError && (
							<div className="flex items-center text-red-500">
								<ExclamationTriangleIcon className="w-5 h-5 mr-1" />
								{loginError}
							</div>
						)}

						<Button className="w-full font-semibold" isSubmit>
							LOGIN
						</Button>

						<Text className="font-[12px] mt-6 mb-6">
							Can&apos;t access your account?{' '}
							<Link href={'/forgot-password'} className="inline">
								<span className="ml-1 font-normal tracking-normal cursor-pointer contents font-inter text-primary">
									Reset your password
								</span>
							</Link>
						</Text>

						<Button
							onClick={handleCreateNewAccountClick}
							type="secondary"
							className="w-full mt-4 font-semibold"
						>
							CREATE NEW ACCOUNT
						</Button>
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
				</div>
			</div>
		</Layout>
	);
};

export default Login;
