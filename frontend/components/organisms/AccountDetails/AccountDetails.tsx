import { ArrowRightIcon, PencilIcon } from '@heroicons/react/24/outline';
import CheckIcon from 'assets/images/checkmark.svg';
import Button from 'components/atoms/Button';
import Input from 'components/atoms/Input';
import Select from 'components/atoms/Select';
import Text from 'components/atoms/Text';
import PasswordForm from 'components/organisms/PasswordForm/PasswordForm';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import countryList from 'react-select-country-list';
import {
	useForgotPasswordMutation,
	useRequestEmailUpdateMutation,
	useUpdateUserMutation,
	useUpdateUserPasswordMutation,
} from 'redux/api/authAPI';
import { useAppSelector } from 'redux/hooks';
import { UserState, loadUser } from 'redux/slices/userSlice';
import { IErrorMessage, IUpdatePassword } from 'types/Auth';

const AccountDetails: React.FC = () => {
	const dispatch = useDispatch();

	const [updateUser, { data, isSuccess, isError, error }] =
		useUpdateUserMutation();
	const [
		updateUserPassword,
		{
			data: dataPwd,
			isSuccess: isSuccessPwd,
			isError: isErrorPwd,
			error: errorPwd,
		},
	] = useUpdateUserPasswordMutation();
	const [
		requestEmailUpdate,
		{
			isSuccess: isSuccessEmailUpdate,
			isError: isErrorEmailUpdate,
			error: errorEmailUpdate,
		},
	] = useRequestEmailUpdateMutation();
	const [passwordUpdated, setPasswordUpdated] = useState(false);
	const [passwordUpdateError, setPasswordUpdateError] = useState(false);
	const user = useAppSelector((state) => state.user);
	const countryOptions = useMemo(() => countryList().getData(), []);
	const [editMode, setEditMode] = useState(false);
	const [editPasswordMode, setEditPasswordMode] = useState(false);
	const [editEmailMode, setEditEmailMode] = useState(false);
	const [successMessage, setSuccessMessage] = useState('');
	const [errorMessage, setErrorMessage] = useState('');
	const [isFormValid, setIsFormValid] = useState(false);
	const [newEmail, setNewEmail] = useState('');
	const [newEmailError, setNewEmailError] = useState('');
	const [emailUpdateErrorMessage, setEmailUpdateErrorMessage] = useState('');
	const [isEmailUpdateRequested, setIsEmailUpdateRequested] = useState(false);
	const [formState, setFormState] = useState({
		firstName: '',
		lastName: '',
		country: 'Australia',
		contactNumber: '',
		school: '',
		accountType: '',
	});
	const [errorState, setErrorState] = useState({
		firstName: '',
		lastName: '',
		contactNumber: '',
	});
	const [showEmailConfirmation, setShowEmailConfirmation] = useState(false);

	const getAccountType = () => {
		let accountType = '';
		if (user.user_licenses_admin) {
			user.user_licenses_admin.forEach((license) => {
				if (license.license_name === 'Academic') {
					accountType = license.license_name;
				}
			});
		}

		setFormState((prevState) => {
			return {
				...prevState,
				accountType,
			};
		});
	};

	const getSchool = () => {
		let school = '';
		if (user.user_licenses_admin) {
			user.user_licenses_admin.forEach((license) => {
				if (license.school_name && license.school_name.length > 0) {
					school = license.school_name;
				}
			});
		}

		if (user.user_licenses_member) {
			if (
				user.user_licenses_member.school_name &&
				user.user_licenses_member.school_name.length > 0
			) {
				school = user.user_licenses_member.school_name;
			}
		}
		setFormState((prevState) => {
			return {
				...prevState,
				school,
			};
		});
	};

	const setInitialFormState = (user: UserState) => {
		setFormState({
			firstName: user.firstName || '',
			lastName: user.lastName || '',
			country: user.country || 'Australia',
			contactNumber: user.contactNumber || '',
			school: '',
			accountType: '',
		});
	};
	const [isEmailSent, setIsEmailSent] = useState(false);
	const [forgotPassword, { isSuccess: forgotPasswordIsSuccess }] =
		useForgotPasswordMutation();

	useEffect(() => {
		if (isSuccess && data) {
			setSuccessMessage('Changes saved');
		}
	}, [isSuccess, data]);

	useEffect(() => {
		if (forgotPasswordIsSuccess) {
			setIsEmailSent(true);
		}
	}, [forgotPasswordIsSuccess]);

	useEffect(() => {
		if (isSuccessPwd && dataPwd) {
			setPasswordUpdated(true);
			setPasswordUpdateError(false);
			if (user.id) {
				dispatch(
					loadUser({
						...user,
						dateOfLastPasswordUpdate: dataPwd.dateOfLastPasswordUpdate,
					})
				);
			}
		}
	}, [isSuccessPwd, dataPwd, dispatch, user]);

	useEffect(() => {
		if (isError && error) {
			try {
				if ('error' in error) {
					setErrorMessage(error.error);
					return;
				} else if ('data' in error) {
					const errorResponse = error.data as IErrorMessage;
					setErrorMessage(errorResponse.error.message);
					return;
				}
				setErrorMessage('Something went wrong');
			} catch (exception) {
				setErrorMessage('Something went wrong');
			}
		}
	}, [isError, error]);

	useEffect(() => {
		if (isErrorPwd && errorPwd) {
			setPasswordUpdateError(true);
			setPasswordUpdated(false);
		}
	}, [isErrorPwd, errorPwd]);

	useEffect(() => {
		if (isSuccessEmailUpdate) {
			setIsEmailUpdateRequested(true);
			setEditEmailMode(false);
		}
	}, [isSuccessEmailUpdate]);
	
	useEffect(() => {
		if (isErrorEmailUpdate && errorEmailUpdate) {
			try {
				if ('error' in errorEmailUpdate) {
					setEmailUpdateErrorMessage(errorEmailUpdate.error);
					return;
				} else if ('data' in errorEmailUpdate) {
					const errorResponse = errorEmailUpdate.data as IErrorMessage;
					setEmailUpdateErrorMessage(errorResponse.error.message);
					return;
				}
				setEmailUpdateErrorMessage('Something went wrong with email update');
			} catch (exception) {
				setEmailUpdateErrorMessage('Something went wrong with email update');
			}
		}
	}, [isErrorEmailUpdate, errorEmailUpdate]);

	useEffect(() => {
		setInitialFormState(user);
		getSchool();
		getAccountType();
	}, [user]);

	useEffect(() => {
		setIsFormValid(
			!Boolean(Object.values(errorState).find((err) => err.length > 0))
		);
	}, [errorState]);

	const handleOnChange = (value: string, name: string) => {
		setFormState((prevState) => {
			return {
				...prevState,
				[name]: value,
			};
		});
	};

	const validateInput = async (value: string) => {
		let errorMessage = '';
		switch (value) {
			case 'firstName':
				if (formState.firstName?.length === 0) {
					errorMessage = 'First name required';
				}
				break;
			case 'lastName':
				if (formState.lastName?.length === 0) {
					errorMessage = 'Last name required';
				}
				break;
			case 'contactNumber':
				if (
					!/^(?:\+?(61))? ?(?:\((?=.*\)))?(0?[2-57-8])\)? ?(\d\d(?:[- ](?=\d{3})|(?!\d\d[- ]?\d[- ]))\d\d[- ]?\d[- ]?\d{3})$/.test(
						formState.contactNumber
					) &&
					formState.contactNumber.length > 0
				) {
					errorMessage = 'Invalid number';
				}
				break;
			default:
				errorMessage = '';
		}

		await setErrorState((prevState) => {
			return {
				...prevState,
				[value]: errorMessage,
			};
		});
	};

	const onSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		setEditMode(!editMode);
		if (!user.id) return;
		const payload = {
			id: user.id,
			firstName: formState.firstName,
			lastName: formState.lastName,
			contactNumber: formState.contactNumber || '',
			country: formState.country,
		};
		updateUser(payload);
	};

	const formatDate = (createdAt?: string) => {
		if (!createdAt) return '';
		const date = new Date(createdAt);
		return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
	};

	const validateEmail = (email: string) => {
		const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
		return re.test(String(email).toLowerCase());
	};

	const handleChangeEmailClick = () => {
		if (editEmailMode && newEmail) {
			// Validate email
			if (!validateEmail(newEmail)) {
				setNewEmailError('Please enter a valid email address');
				return;
			}
			
			// Show confirmation modal
			setShowEmailConfirmation(true);
		} else {
			// Just toggle edit mode
			setEditEmailMode(!editEmailMode);
			setNewEmail('');
			setNewEmailError('');
			setEmailUpdateErrorMessage('');
			setIsEmailUpdateRequested(false);
		}
	};

	const handleConfirmEmailChange = () => {
		// Submit email update request
		requestEmailUpdate({ newEmail });
		setShowEmailConfirmation(false);
	};

	const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setNewEmail(e.target.value);
		setNewEmailError('');
	};

	// This version handles direct string input from the Input component
	const handleEmailStringChange = (value: string) => {
		setNewEmail(value);
		setNewEmailError('');
	};

	const handleChangePasswordClick = () => {
		setEditPasswordMode((prev) => !prev);
	};

	const updatePassword = (payload: IUpdatePassword) => {
		updateUserPassword(payload);
	};

	const onForgotPasswordButtonClick = async () => {
		if (user.email) {
			await forgotPassword({ email: user.email });
		}
	};

	return (
		<div className="max-w-[830px] w-full mb-8 grow">
			<section>
				<h1 className="text-xl text-center uppercase">Account details</h1>
				<Text
					className="w-full text-left font-inter font-thin tracking-normal !text-xl my-6 uppercase"
					color="text-gray-900"
				>
					Profile Details
				</Text>
				<form
					onSubmit={onSubmit}
					className="w-full p-4 bg-white rounded-md shadow-lg"
				>
					<div className="grid items-start grid-cols-2 mb-4 gap-x-8 gap-y-4">
						<Input
							type="text"
							value={formState.firstName}
							label="First name"
							onChange={(value: string) => handleOnChange(value, 'firstName')}
							id="firstName"
							onBlur={() => validateInput('firstName')}
							errorMessage={errorState.firstName && errorState.firstName}
							isDisabled={!editMode}
						/>
						<Input
							type="text"
							value={formState.lastName}
							label="Last name"
							onChange={(value: string) => handleOnChange(value, 'lastName')}
							id="lastName"
							onBlur={() => validateInput('lastName')}
							errorMessage={errorState.lastName && errorState.lastName}
							isDisabled={!editMode}
						/>
						<Input
							type="text"
							value={formState.contactNumber}
							label="Contact"
							onChange={(value: string) =>
								handleOnChange(value, 'contactNumber')
							}
							id="contactNumber"
							onBlur={() => validateInput('contactNumber')}
							errorMessage={
								errorState.contactNumber && errorState.contactNumber
							}
							isDisabled={!editMode}
						/>
						{formState.accountType && formState.accountType === 'Academic' && (
							<Input
								type="text"
								label="Organisation"
								value={formState.school || ''}
								isDisabled
							/>
						)}
						<Select
							options={countryOptions}
							label="Country"
							rounded
							selected={formState.country}
							onChange={(value: string) => handleOnChange(value, 'country')}
							size="normal"
							isDisabled={!editMode}
						/>
					</div>
					{!editMode && (
						<div className="flex items-center">
							<Button
								className="mr-4 min-w-4"
								onClick={() => {
									setEditMode(true);
									setSuccessMessage('');
									setErrorMessage('');
								}}
							>
								EDIT <PencilIcon height={14} className="ml-4" />
							</Button>
							{successMessage && (
								<p className="flex items-center text-xs text-blue">
									<CheckIcon />
									<span className="ml-1">{successMessage}</span>
								</p>
							)}
							{errorMessage && (
								<p className="flex items-center text-xs text-primary">
									{errorMessage}
								</p>
							)}
						</div>
					)}
					{editMode && (
						<Button className="min-w-4" isSubmit isDisabled={!isFormValid}>
							SAVE CHANGES
						</Button>
					)}
				</form>
			</section>
			{user && (
				<section>
					<Text
						className="w-full text-left font-inter font-thin tracking-normal !text-xl my-6 uppercase"
						color="text-gray-900"
					>
						Access and Security
					</Text>
					<div className="w-full p-4 bg-white rounded-md shadow-lg">
						<p className="block text-sm font-bold tracking-normal font-inter text-[#111928]">
							Email
						</p>
						{editEmailMode ? (
							<>
								<Text>{user.email}</Text>
								<div className="mt-2">
									<Input
										type="email"
										placeholder="New email address"
										value={newEmail}
										onChange={handleEmailStringChange}
										errorMessage={newEmailError||emailUpdateErrorMessage}
									/>

								</div>
								<div className="my-4 flex space-x-2">
									<Button
										onClick={handleChangeEmailClick}
										type="primary"
										size="sm"
									>
										Submit
									</Button>
									<Button
										onClick={() => {
											setEditEmailMode(false);
											setNewEmail('');
											setNewEmailError('');
											setEmailUpdateErrorMessage('');
										}}
										type="secondary"
										size="sm"
									>
										Cancel
									</Button>
								</div>
							</>
						) : (
							<>
								<Text>{user.email}</Text>
								{isEmailUpdateRequested ? (
									<Text className="text-sm text-green-600 mt-1">
										Confirmation email sent. Please check your new email to complete the update.
									</Text>
								) : (
									<Button
										onClick={handleChangeEmailClick}
										className="bg-[#F5F5F5] my-2 text-[#1A1A1A] hover:bg-[#E5E5E5]"
									>
										CHANGE <PencilIcon height={14} className="ml-4" />
									</Button>
								)}
							</>
						)}
						<p className="block text-sm font-bold tracking-normal font-inter text-[#111928]">
							Password
						</p>
						<Text className="m-4 text-sm">
							Last updated on{' '}
							{user.dateOfLastPasswordUpdate
								? formatDate(String(user.dateOfLastPasswordUpdate))
								: formatDate(user.createdAt)}
							.
						</Text>
						<Button
							type="secondary"
							className="mb-4 font-bold min-w-6"
							onClick={handleChangePasswordClick}
						>
							CHANGE <PencilIcon height={14} className="ml-4" />
						</Button>
						{editPasswordMode && (
							<>
								<PasswordForm
									incorrectCurrentPassword={passwordUpdateError}
									onSubmit={updatePassword}
									successfullyUpdated={passwordUpdated}
								/>

								<Button
									className="pl-0 mt-2"
									type="tertiary"
									onClick={onForgotPasswordButtonClick}
									isDisabled={isEmailSent}
								>
									Can&apos;t remember your current password? Reset your password via
									email
									<ArrowRightIcon height={16} className="ml-2" />
								</Button>
								{isEmailSent && (
									<p className="flex items-center text-xs text-blue">
										<CheckIcon height={14} className="mr-1" />
										Email sent successfully
									</p>
								)}
							</>
						)}
					</div>
				</section>
			)}

			{/* Email Confirmation Modal */}
			{showEmailConfirmation && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
						<h3 className="text-lg font-bold mb-4">Confirm Email Change</h3>
						<p className="mb-4">
							Changing your email may affect your purchase history and account access. 
						</p>
						<p className="mb-4">
							If you have any questions or concerns, please contact us at <a href="mailto:contact@choice-metrics.com" className="text-blue-500">contact@choice-metrics.com</a>.
						</p>
						<p className="mb-4">
							A confirmation email will be sent to this new address and you will need to confirm the change before you can login with the new email.
						</p>
						<p className="mb-4">
							Are you sure you want to change your email to <span className="font-semibold">{newEmail}</span>?
						</p>

						<div className="flex justify-end space-x-3 mt-4">
							<Button
								onClick={() => setShowEmailConfirmation(false)}
								type="secondary"
								size="sm"
							>
								Cancel
							</Button>
							<Button
								onClick={handleConfirmEmailChange}
								type="primary"
								size="sm"
							>
								Confirm Change
							</Button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default AccountDetails;
