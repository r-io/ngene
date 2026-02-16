import type { Schema, Attribute } from '@strapi/strapi';

export interface SettingFormatOrder extends Schema.Component {
	collectionName: 'components_experiment_format_orders';
	info: {
		displayName: 'Sort';
		description: '';
	};
	attributes: {
		alternative: Attribute.String;
		order: Attribute.Integer;
		column: Attribute.Integer;
		rows: Attribute.Component<'setting.sort-row', true>;
	};
}

export interface SettingFormatRow extends Schema.Component {
	collectionName: 'components_experiment_format_rows';
	info: {
		displayName: 'Format Row';
		description: '';
	};
	attributes: {
		value: Attribute.String;
		description: Attribute.String;
	};
}

export interface SettingFormat extends Schema.Component {
	collectionName: 'components_format_formats';
	info: {
		displayName: 'Format';
		description: '';
	};
	attributes: {
		attribute: Attribute.String;
		description: Attribute.String;
		rows: Attribute.Component<'setting.format-row', true>;
	};
}

export interface SettingSortRow extends Schema.Component {
	collectionName: 'components_experiment_sort_rows';
	info: {
		displayName: 'Sort Row';
		description: '';
	};
	attributes: {
		attribute: Attribute.String;
		order: Attribute.Integer;
	};
}

export interface UserBillingAddress extends Schema.Component {
	collectionName: 'components_user_billing_addresses';
	info: {
		displayName: 'Billing Address';
		icon: 'pin';
		description: '';
	};
	attributes: {
		line1: Attribute.String;
		line2: Attribute.String;
		state: Attribute.String;
		suburb: Attribute.String;
		city: Attribute.String;
		country: Attribute.String;
		postal_code: Attribute.String;
	};
}

export interface UserBillingDetails extends Schema.Component {
	collectionName: 'components_user_billing_details';
	info: {
		displayName: 'Billing Details';
		description: '';
	};
	attributes: {
		business_name: Attribute.String;
		business_number: Attribute.String;
		purchasing_as_business: Attribute.Boolean;
	};
}

declare module '@strapi/types' {
	export module Shared {
		export interface Components {
			'setting.format-order': SettingFormatOrder;
			'setting.format-row': SettingFormatRow;
			'setting.format': SettingFormat;
			'setting.sort-row': SettingSortRow;
			'user.billing-address': UserBillingAddress;
			'user.billing-details': UserBillingDetails;
		}
	}
}
