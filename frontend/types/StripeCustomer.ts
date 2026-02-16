export interface IStripeCustomerAddress {
	line1: string;
	line2: string;
	city: string;
	country: string;
	postal_code: string;
	state: string;
}

export interface IStripeCustomerUpdateAddressPayload {
	line1: string;
	line2: string;
	city: string;
	country: string;
	postal_code: string;
	state: string;
}

export interface IStripeCustomer {
	address: IStripeCustomerAddress;
}
