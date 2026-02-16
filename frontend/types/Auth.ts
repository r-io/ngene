import { IUserLicense } from './UserLicense';

export interface IErrorMessage {
	error: {
		message: string;
	};
}

export interface ILoginPayload {
	identifier: string;
	password: string;
}
export interface ILoginResponse {
	jwt: string;
	user: {
		blocked: boolean;
		confirmed: boolean;
		createdAt: string;
		email: string;
		id: number;
		updatedAt: string;
		username: string;
		firstName: string;
		lastName: string;
		accountType: string;
		dateOfLastPasswordUpdate: Date;
	};
}

export interface IGetUser {
	blocked: boolean;
	confirmed: boolean;
	createdAt: string;
	email: string;
	id: number;
	provider: string;
	updatedAt: string;
	username: string;
	firstName: string;
	lastName: string;
	country: string;
	organisation: string;
	contactNumber: string;
	dateOfLastPasswordUpdate: Date;
	hasSeenLicencePage:boolean;
	role?: {
		name: string;
	};
	user_licenses_member?: IUserLicense;
	user_licenses_admin?: IUserLicense[];
	billingAddress: IBillingAddress;
	billingDetails: IBillingDetails;
}

export interface IBillingAddress {
	line1: string;
	line2: string;
	suburb: string;
	city: string;
	country: string;
	postal_code: string;
	state: string;
}

export interface IInvoiceNotes {
	invoiceId: string;
	description: string;
}

export interface IBillingDetails {
	business_name?: string;
	business_number?: string;
	purchasing_as_business?: boolean;
}

export interface IInvoiceRequest {
	id: String;
}

export interface ITaxRateRequest {
	id: String;
}

export interface IRegisterPayload {
	email: string;
	username: string;
	password: string;
	firstName: string;
	lastName: string;
}

export interface IUpdateUser {
	id: number;
	contactNumber?: string;
	firstName?: string;
	lastName?: string;
	country?: string;
}

export interface IUpdatePassword {
	currentPassword: string;
	password: string;
	passwordConfirmation: string;
}

export interface IUpdatePasswordResponse {
	dateOfLastPasswordUpdate: Date;
}

export interface IResetPasswordPayload {
	code: string | undefined;
	password: string;
	passwordConfirmation: string;
}
export interface IConfirmPayload {
	email: string;
	token: string;
}
export interface IConfirLicenceInvitationPayload {
	email: string;
	token: string;
	userAcceptedInvitation: boolean;
}

export interface IRequestEmailUpdatePayload {
	newEmail: string;
}

export interface IConfirmEmailUpdatePayload {
	token: string;
	email: string;
}
