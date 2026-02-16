import { IStripeCustomerAddress } from './StripeCustomer';

export interface IStripeLinesDataObj {
	id: string;
	object: 'line_item';
	amount: number;
	amount_excluding_tax: 72636;
	currency: 'aud';
	description: string; //'Advanced Licence - 3 Year';
	discount_amounts: [];
	discountable: true;
	discounts: [];
	invoice: string; // 'in_1OsuwhApD4AZdJZVjuwFyX9m';
	invoice_item: string; //'ii_1OsuwzApD4AZdJZV8ib2HbsP';
	livemode: boolean;
	metadata: {};
	period: {
		end: number; // 1710110077;
		start: number; //1710110077;
	};
	plan: null;
	price: {
		id: string; //'price_1OpM5bApD4AZdJZVRPF9VwZD';
		object: 'price';
		active: boolean;
		billing_scheme: 'per_unit';
		created: number; // 1709261087;
		currency: 'aud';
		custom_unit_amount: null;
		livemode: boolean;
		lookup_key: null;
		metadata: {};
		nickname: null;
		product: string; // 'prod_PefQ9h1JEHLAXx';
		recurring: null;
		tax_behavior: string; // 'inclusive';
		tiers_mode: null;
		transform_quantity: null;
		type: 'one_time';
		unit_amount: number; // 79900;
		unit_amount_decimal: string; // '79900';
	};
	proration: boolean;
	proration_details: {
		credited_items: null;
	};
	quantity: number;
	subscription: null;
	tax_amounts: [
		{
			amount: number; //7264;
			inclusive: boolean;
			tax_rate: string; // 'txr_1Ot03BApD4AZdJZVwj6XMY0u';
			taxability_reason: string; // 'standard_rated';
			taxable_amount: number; // 72636;
		}
	];
	tax_rates: [];
	type: string; //'invoiceitem';
	unit_amount_excluding_tax: number;
}

export interface IStripeInvoiceLines {
	object: 'list';
	data: IStripeLinesDataObj[];
	has_more: boolean;
	total_count: number;
	url: string;
}

export interface IStripeCustomerTaxId {
	type: string;
	value: string;
}

export interface IStripeTotalTaxAmount {
	amount: number;
	inclusive: boolean;
	tax_rate: string;
	taxability_reason: string;
	taxable_amount: number;
}

export interface IStripeTotalDiscountAmount {
	amount: number;
}

export interface IStripeTaxRate {
	id: string;
	object: 'tax_rate';
	active: boolean;
	country: null;
	created: number;
	description: string;
	display_name: string;
	inclusive: boolean;
	jurisdiction: string;
	livemode: boolean;
	metadata: {};
	percentage: number;
	state: null;
	tax_type: null;
}

export interface IStripeInvoice {
	id: String;
	object: String;
	account_country: String;
	account_name: String;
	account_tax_ids?: String[];
	amount_due: number;
	amount_paid: number;
	amount_remaining: number;
	amount_shipping: number;
	application: null;
	application_fee_amount: null;
	attempt_count: number;
	attempted: false;
	auto_advance: false;
	automatic_tax: {
		enabled: false;
		liability: null;
		status: null;
	};
	billing_reason: String;
	charge: null;
	collection_method: String;
	created: number;
	currency: String;
	custom_fields: null;
	customer: String;
	customer_address: IStripeCustomerAddress;
	customer_email: String;
	customer_name: String;
	customer_phone: null;
	customer_shipping: null;
	customer_tax_exempt: String;
	customer_tax_ids: IStripeCustomerTaxId[];
	default_payment_method: null;
	default_source: null;
	default_tax_rates: [];
	description: null;
	discount: {
		coupon: {
			name: String;
			percent_off: number;
		};

	};
	discounts: [];
	due_date: null;
	ending_balance: null;
	footer: null;
	from_invoice: null;
	hosted_invoice_url: null;
	invoice_pdf: null;
	issuer: {
		type: String;
	};
	last_finalization_error: null;
	latest_revision: null;
	lines: IStripeInvoiceLines;
	// {
	// 	object: String;
	// 	data: [];
	// 	has_more: false;
	// 	total_count: number;
	// 	url: String;
	// };
	livemode: false;
	metadata: {
		notes: string;
	};
	next_payment_attempt: null;
	number: null;
	on_behalf_of: null;
	paid: false;
	paid_out_of_band: false;
	payment_intent: null;
	payment_settings: {
		default_mandate: null;
		payment_method_options: null;
		payment_method_types: null;
	};
	period_end: number;
	period_start: number;
	post_payment_credit_notes_amount: number;
	pre_payment_credit_notes_amount: number;
	quote: null;
	receipt_number: null;
	rendering_options: null;
	shipping_cost: null;
	shipping_details: null;
	starting_balance: number;
	statement_descriptor: null;
	status: String;
	status_transitions: {
		finalized_at: null;
		marked_uncollectible_at: null;
		paid_at: null;
		voided_at: null;
	};
	subscription: null;
	subtotal: number;
	subtotal_excluding_tax: number;
	tax: number;
	test_clock: null;
	total: number;
	total_discount_amounts: IStripeTotalDiscountAmount[];
	total_excluding_tax: number;
	total_tax_amounts: IStripeTotalTaxAmount[];
	transfer_data: null;
	webhooks_delivered_at: number;
}
