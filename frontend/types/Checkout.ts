export interface ICheckoutPayload {
	priceId: string;
	quantity: number;
	school_name?: string;
	email?: string;
	accountExists?: boolean;
}
export interface ICustomCheckoutPayload {
	productName: string;
	price: number;
	email: string;
	quantity: number;
	school_name?: string;
	duration: IDurationType;
	accountLicenseId: number;
	userlicenseId: number;
	description?: string;
}
export interface ICheckoutResponse {
	url: string;
}
export interface ICheckoutSuccessPayload {
	sessionId: string;
	account_license?: string;
	account_license_id?: number;
	start_date?: string;
	expiry_date?: string;
	school_name?: string;
	license_name?: string;
	user_license?: string;
	quantity?: number;
	duration?: string;
	payment_intent?: string;
}

export type IDurationType = 'CURRENT' | 'YEARLY_1' | 'YEARLY_3' | 'MONTHLY_1';
