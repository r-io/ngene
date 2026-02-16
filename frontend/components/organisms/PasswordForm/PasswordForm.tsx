import { CheckIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Input from 'components/atoms/Input';
import React, { useState } from 'react';
import { IUpdatePassword } from 'types/Auth';

type IPasswordForm = {
	incorrectCurrentPassword?: boolean;
	onSubmit: (formValues: IUpdatePassword) => void;
	successfullyUpdated?: boolean;
};

const PasswordForm: React.FC<IPasswordForm> = ({
	incorrectCurrentPassword,
	onSubmit,
	successfullyUpdated,
}) => {
	const [password, setPassword] = useState('');
	const [currentPassword, setCurrentPassword] = useState('');
	const [currentPasswordError, setCurrentPasswordError] = useState(false);
	const [passwordError, setPasswordError] = useState(false);
	const [confirmPassword, setConfirmPassword] = useState('');
	const [confirmPasswordError, setConfirmPasswordError] = useState(false);

	const isInvalidPassword = (pwd: string) => {
		return (
			pwd.length < 8 || pwd.search(/\d/) === -1 || pwd.search(/[a-zA-Z]/) === -1
		);
	};

	const validateCurrentPassword = () => {
		setCurrentPasswordError(isInvalidPassword(currentPassword));
	};

	const validatePassword = () => {
		setPasswordError(isInvalidPassword(password));
	};

	const validateConfirmPassword = () => {
		if (password !== confirmPassword) {
			setConfirmPasswordError(true);
		} else {
			setConfirmPasswordError(false);
		}
	};

	const isFormInvalid = () => {
		return Boolean(
			currentPasswordError || passwordError || confirmPasswordError
		);
	};

	const handleOnSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		if (isFormInvalid()) return;
		onSubmit({
			currentPassword,
			password,
			passwordConfirmation: confirmPassword,
		});
	};

	return (
		<form onSubmit={handleOnSubmit}>
			<div className="grid items-end grid-cols-2 gap-2 mb-4">
				<Input
					type="password"
					id="currentPassword"
					label="Current Password"
					value={currentPassword}
					onChange={setCurrentPassword}
					required
					passwordHideShow
					onBlur={validateCurrentPassword}
					className="col-span-1"
				/>
				<div>
					{currentPasswordError && (
						<p
							className="flex items-center col-span-2 mb-2 text-sm text-red-600"
							id="email-error"
						>
							<InformationCircleIcon height={16} className="mr-1" />
							Passwords must be 8 characters or more in length, have a letter
							and a number.
						</p>
					)}
					{incorrectCurrentPassword && (
						<p
							className="flex items-center col-span-2 mb-2 text-sm text-red-600"
							id="email-error"
						>
							<InformationCircleIcon height={16} className="mr-1" />
							Current password is incorrect
						</p>
					)}
				</div>
				<Input
					type="password"
					id="password"
					label="Password"
					value={password}
					onChange={setPassword}
					required
					passwordHideShow
					onBlur={validatePassword}
					className="col-span-1"
				/>
				<div>
					{passwordError && (
						<p
							className="flex col-span-2 mt-2 text-sm text-red-600 items-top"
							id="email-error"
						>
							<InformationCircleIcon height={16} className="mr-1" />
							Passwords must be 8 characters or more in length, have a letter
							and a number.
						</p>
					)}
				</div>
				<Input
					type="password"
					id="password"
					label="Confirm Password"
					value={confirmPassword}
					onChange={setConfirmPassword}
					required
					passwordHideShow
					onBlur={validateConfirmPassword}
					className="col-span-1"
				/>
				<div>
					{confirmPasswordError && (
						<p
							className="flex items-center col-span-2 mt-2 text-sm text-red-600"
							id="email-error"
						>
							<InformationCircleIcon height={16} className="mr-1" />
							Passwords don&apos;t match.
						</p>
					)}
				</div>
			</div>

			<div className="flex items-center">
				<Button type="primary" className="mr-4 font-bold min-w-6" isSubmit>
					UPDATE PASSWORD
				</Button>
				{successfullyUpdated && (
					<p className="flex items-center text-xs text-blue">
						<CheckIcon height={14} className="mr-1" />
						Password updated successfully
					</p>
				)}
			</div>
		</form>
	);
};

export default PasswordForm;
