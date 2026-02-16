import { IInvoice } from 'components/organisms/AccountBilling/AccountBilling';

export interface IGetUsersPayload {
	sortDirection: string;
	sortByColumn: string;
	searchString: string;
	searchAssignedAt: string;
	searchFirstName: string;
	searchLastName: string;
	searchEmail: string;
	searchLicenseName: string;
	searchID: string;
	searchExpiryDate: string;
	searchStatus: string;
	searchCpuWeek: string;
	searchCpuMonth: string;
	searchCpuYear: string;

	sortByAssignedAt: boolean | null;
	sortByFirstName: boolean | null;
	sortByLastName: boolean | null;
	sortByEmail: boolean | null;
	sortByLicenseName: boolean | null;
	sortByID: boolean | null;
	sortByExpiryDate: boolean | null;
	sortByCpuWeek: boolean | null;
	sortByCpuMonth: boolean | null;
	sortByCpuYear: boolean | null;
}

export interface IGetLicensesPayload {
	sortDirection: string;
	sortByColumn: string;
	searchString: string;
	searchCreatedAt: string;
	searchFirstName: string;
	searchLastName: string;
	searchEmail: string;
	searchAdminEmail: string;
	searchInstitution: string;
	searchLicenseName: string;
	searchTier: string;
	searchDuration: string;
	searchID: string;
	searchExpiryDate: string;
	searchComment?: string;
	searchStatus: string;
	searchInvoice: string;


	sortByCreatedAt: boolean | null;
	sortByFirstName: boolean | null;
	sortByLastName: boolean | null;
	sortByEmail: boolean | null;
	sortByAdminEmail: boolean | null;
	sortByInstitution: boolean | null;
	sortByLicenseName: boolean | null;
	sortByTier: boolean | null;
	sortByDuration: boolean | null;
	sortByID: boolean | null;
	sortByExpiryDate: boolean | null;
	sortComment?: boolean | null;
	sortByStatus: boolean | null;
	sortByInvoice: boolean | null;
}

export interface IGetFreeLicensesPayload {
	sortDirection: string;
	sortByColumn: string;
	searchString: string;
	searchCreatedAt: string;
	searchFirstName: string;
	searchLastName: string;
	searchEmail: string;
	searchInstitution: string;
	searchLicenseName: string;
	searchTier: string;
	searchDuration: string;
	searchID: string;
	searchExpiryDate: string;
	searchComment?: string;
	searchStatus: string;



	sortByCreatedAt: boolean | null;
	sortByFirstName: boolean | null;
	sortByLastName: boolean | null;
	sortByEmail: boolean | null;
	sortByInstitution: boolean | null;
	sortByLicenseName: boolean | null;
	sortByTier: boolean | null;
	sortByDuration: boolean | null;
	sortByID: boolean | null;
	sortByExpiryDate: boolean | null;
	sortComment?: boolean | null;
}

export interface IUserDetails {
	user: IUser;
	invoice: IInvoice;
}
export interface IUser {
	id: number;
	start_date: string;
	expiry_date: string;
	license_number: string;
	account_license: IAccountLicense;
	user_licenses_member: IUserLicense;
	user_analytic: IUserAnalytic;
	quantity: number;
	admin: IMember;
	firstName: string;
	lastName: string;
	email: string;
	confirmationToken?: string;
	confirmed?: boolean;
	pending_confirmation_user?: IMember;
}

export interface StrapiStripeInvoice {
	status: string;
	invoice_url: string;
	id: string;
}

export interface ILicenseDetails {
	license: IUserLicense;
	invoice: IInvoice;
}

export interface IUserAnalytic {
	id: number;
	cpu_week_hours: number;
	cpu_month_hours: number;
	cpu_year_hours: number;
}
export interface IUserLicense {
	id: number;
	createdAt: string;
	start_date: string;
	expiry_date: string;
	license_number: string;
	account_license: IAccountLicense;
	member: IMember;
	quantity: number;
	admin: IMember;
	pending_confirmation_user?: IMember;
	license_name?: string;
	school_name?: string;
	comment?: string;
	status?: string;
	stripe_invoice?: StrapiStripeInvoice;
}
export interface IAccountLicense {
	id: number;
	account: IAccountType;
	license: ILicenseType;
	period: 'MONTHLY_1' | 'YEARLY_1' | 'YEARLY_3';
	price: number;
	price_label: string;
	stripe_price_id: string;
	duration_in_days: number;
}

export interface IGetPrices {
	// a list of price objects
	prices: IAccountLicense[];
}

export interface IMember {
	id: number;
	firstName: string;
	lastName: string;
	email: string;
	confirmed?: boolean;
}

export interface IInviteUserPayload {
	email: string;
	username: string;
	firstName: string;
	lastName: string;
	isCreatedByAdmin: boolean;
	userLicenseId: number;
}
export interface IRemoveUserPayload {
	id: number;
	licenseId: number;
}

export interface IGetMemberResponse {
	id: number;
	firstName: string;
	lastName: string;
	email: string;
	user_licenses_member?: {
		id: number;
	};
	user_licenses_admin?: {
		id: number;
	}[];
}

export interface ICreateLicensePayload {
	account_license: number;
	start_date: string;
	expiry_date: string;
	school_name?: string;
	license_number?: string;
	license_name: string;
}

export interface ICreateFreeLicensePayload {
	account_license: string;
	start_date: string;
	expiry_date: string;
	school_name?: string;
	license_number?: string;
	license_name: string;
	assign_to: string;
	first_name: string;
	last_name: string;
	number_of_licenses: number;
	period:string;
	comment: string;
}

export type ILicenseType = 'Basic' | 'Standard' | 'Advanced';
export type IAccountType = 'Regular' | 'Academic' | 'Classroom';

export enum AccountTypeEnum {
	Regular = 'Regular',
	Academic = 'Academic',
	Classroom = 'Classroom',
}

export function stringToAccountType(value: string): AccountTypeEnum | undefined {
	if (Object.values(AccountTypeEnum).includes(value as AccountTypeEnum)) {
		return value as AccountTypeEnum;
	}
	if(value==='Classroom'){
		return AccountTypeEnum.Classroom;
	}
	return undefined;
}

export function accountTypeToLabel(value: string): AccountTypeEnum | undefined {
	if (Object.values(AccountTypeEnum).includes(value as AccountTypeEnum)) {
			return value as AccountTypeEnum;
	}
	return undefined;
}

export enum LicenseTypeEnum {
	Basic = 'Basic',
	Standard = 'Standard',
	Advanced = 'Advanced',
	Classroom = 'Classroom'
}

export function stringToLicenseType(value: string): LicenseTypeEnum | undefined {
	if (Object.values(LicenseTypeEnum).includes(value as LicenseTypeEnum)) {
			return value as LicenseTypeEnum;
	}
	return undefined;
}


export enum LicenseDurationEnum {
	weekly_1 = 'weekly_1',
	weekly_2 = 'weekly_2',
	monthly_1 = 'monthly_1',
	monthly_2 = 'monthly_2',
	monthly_3 = 'monthly_3',
	monthly_6 = 'monthly_6',
	yearly_1 = 'yearly_1',
	yearly_3 = 'yearly_3',
}

export function stringToLicenseDuration(value: string): LicenseDurationEnum | undefined {
	if (Object.values(LicenseDurationEnum).includes(value as LicenseDurationEnum)) {
			return value as LicenseDurationEnum;
	}
	return undefined;
}

export function licenseDurationLabelToEnum(value:string): LicenseDurationEnum | undefined {	
		switch (value){
			case '1 week':
				return LicenseDurationEnum.weekly_1;
			case '2 weeks':
				return LicenseDurationEnum.weekly_2;
			case '1 month':
				return LicenseDurationEnum.monthly_1;
			case '2 months':
				return LicenseDurationEnum.monthly_2;
			case '3 months':
				return LicenseDurationEnum.monthly_3;
			case '6 months':
				return LicenseDurationEnum.monthly_6;
			case '1 year':
				return LicenseDurationEnum.yearly_1;
			case '3 years':
				return LicenseDurationEnum.yearly_3;
		}
}
