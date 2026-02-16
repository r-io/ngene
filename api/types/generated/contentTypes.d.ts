import type { Schema, Attribute } from '@strapi/strapi';

export interface AdminPermission extends Schema.CollectionType {
	collectionName: 'admin_permissions';
	info: {
		name: 'Permission';
		description: '';
		singularName: 'permission';
		pluralName: 'permissions';
		displayName: 'Permission';
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		action: Attribute.String &
			Attribute.Required &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		actionParameters: Attribute.JSON & Attribute.DefaultTo<{}>;
		subject: Attribute.String &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		properties: Attribute.JSON & Attribute.DefaultTo<{}>;
		conditions: Attribute.JSON & Attribute.DefaultTo<[]>;
		role: Attribute.Relation<'admin::permission', 'manyToOne', 'admin::role'>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'admin::permission',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'admin::permission',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface AdminUser extends Schema.CollectionType {
	collectionName: 'admin_users';
	info: {
		name: 'User';
		description: '';
		singularName: 'user';
		pluralName: 'users';
		displayName: 'User';
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		firstname: Attribute.String &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		lastname: Attribute.String &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		username: Attribute.String;
		email: Attribute.Email &
			Attribute.Required &
			Attribute.Private &
			Attribute.Unique &
			Attribute.SetMinMaxLength<{
				minLength: 6;
			}>;
		password: Attribute.Password &
			Attribute.Private &
			Attribute.SetMinMaxLength<{
				minLength: 6;
			}>;
		resetPasswordToken: Attribute.String & Attribute.Private;
		registrationToken: Attribute.String & Attribute.Private;
		isActive: Attribute.Boolean &
			Attribute.Private &
			Attribute.DefaultTo<false>;
		roles: Attribute.Relation<'admin::user', 'manyToMany', 'admin::role'> &
			Attribute.Private;
		blocked: Attribute.Boolean & Attribute.Private & Attribute.DefaultTo<false>;
		preferedLanguage: Attribute.String;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<'admin::user', 'oneToOne', 'admin::user'> &
			Attribute.Private;
		updatedBy: Attribute.Relation<'admin::user', 'oneToOne', 'admin::user'> &
			Attribute.Private;
	};
}

export interface AdminRole extends Schema.CollectionType {
	collectionName: 'admin_roles';
	info: {
		name: 'Role';
		description: '';
		singularName: 'role';
		pluralName: 'roles';
		displayName: 'Role';
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		name: Attribute.String &
			Attribute.Required &
			Attribute.Unique &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		code: Attribute.String &
			Attribute.Required &
			Attribute.Unique &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		description: Attribute.String;
		users: Attribute.Relation<'admin::role', 'manyToMany', 'admin::user'>;
		permissions: Attribute.Relation<
			'admin::role',
			'oneToMany',
			'admin::permission'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<'admin::role', 'oneToOne', 'admin::user'> &
			Attribute.Private;
		updatedBy: Attribute.Relation<'admin::role', 'oneToOne', 'admin::user'> &
			Attribute.Private;
	};
}

export interface AdminApiToken extends Schema.CollectionType {
	collectionName: 'strapi_api_tokens';
	info: {
		name: 'Api Token';
		singularName: 'api-token';
		pluralName: 'api-tokens';
		displayName: 'Api Token';
		description: '';
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		name: Attribute.String &
			Attribute.Required &
			Attribute.Unique &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		description: Attribute.String &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}> &
			Attribute.DefaultTo<''>;
		type: Attribute.Enumeration<['read-only', 'full-access', 'custom']> &
			Attribute.Required &
			Attribute.DefaultTo<'read-only'>;
		accessKey: Attribute.String &
			Attribute.Required &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		lastUsedAt: Attribute.DateTime;
		permissions: Attribute.Relation<
			'admin::api-token',
			'oneToMany',
			'admin::api-token-permission'
		>;
		expiresAt: Attribute.DateTime;
		lifespan: Attribute.BigInteger;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'admin::api-token',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'admin::api-token',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface AdminApiTokenPermission extends Schema.CollectionType {
	collectionName: 'strapi_api_token_permissions';
	info: {
		name: 'API Token Permission';
		description: '';
		singularName: 'api-token-permission';
		pluralName: 'api-token-permissions';
		displayName: 'API Token Permission';
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		action: Attribute.String &
			Attribute.Required &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		token: Attribute.Relation<
			'admin::api-token-permission',
			'manyToOne',
			'admin::api-token'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'admin::api-token-permission',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'admin::api-token-permission',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface AdminTransferToken extends Schema.CollectionType {
	collectionName: 'strapi_transfer_tokens';
	info: {
		name: 'Transfer Token';
		singularName: 'transfer-token';
		pluralName: 'transfer-tokens';
		displayName: 'Transfer Token';
		description: '';
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		name: Attribute.String &
			Attribute.Required &
			Attribute.Unique &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		description: Attribute.String &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}> &
			Attribute.DefaultTo<''>;
		accessKey: Attribute.String &
			Attribute.Required &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		lastUsedAt: Attribute.DateTime;
		permissions: Attribute.Relation<
			'admin::transfer-token',
			'oneToMany',
			'admin::transfer-token-permission'
		>;
		expiresAt: Attribute.DateTime;
		lifespan: Attribute.BigInteger;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'admin::transfer-token',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'admin::transfer-token',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface AdminTransferTokenPermission extends Schema.CollectionType {
	collectionName: 'strapi_transfer_token_permissions';
	info: {
		name: 'Transfer Token Permission';
		description: '';
		singularName: 'transfer-token-permission';
		pluralName: 'transfer-token-permissions';
		displayName: 'Transfer Token Permission';
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		action: Attribute.String &
			Attribute.Required &
			Attribute.SetMinMaxLength<{
				minLength: 1;
			}>;
		token: Attribute.Relation<
			'admin::transfer-token-permission',
			'manyToOne',
			'admin::transfer-token'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'admin::transfer-token-permission',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'admin::transfer-token-permission',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface PluginUploadFile extends Schema.CollectionType {
	collectionName: 'files';
	info: {
		singularName: 'file';
		pluralName: 'files';
		displayName: 'File';
		description: '';
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		name: Attribute.String & Attribute.Required;
		alternativeText: Attribute.String;
		caption: Attribute.String;
		width: Attribute.Integer;
		height: Attribute.Integer;
		formats: Attribute.JSON;
		hash: Attribute.String & Attribute.Required;
		ext: Attribute.String;
		mime: Attribute.String & Attribute.Required;
		size: Attribute.Decimal & Attribute.Required;
		url: Attribute.String & Attribute.Required;
		previewUrl: Attribute.String;
		provider: Attribute.String & Attribute.Required;
		provider_metadata: Attribute.JSON;
		related: Attribute.Relation<'plugin::upload.file', 'morphToMany'>;
		folder: Attribute.Relation<
			'plugin::upload.file',
			'manyToOne',
			'plugin::upload.folder'
		> &
			Attribute.Private;
		folderPath: Attribute.String &
			Attribute.Required &
			Attribute.Private &
			Attribute.SetMinMax<{
				min: 1;
			}>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'plugin::upload.file',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'plugin::upload.file',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface PluginUploadFolder extends Schema.CollectionType {
	collectionName: 'upload_folders';
	info: {
		singularName: 'folder';
		pluralName: 'folders';
		displayName: 'Folder';
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		name: Attribute.String &
			Attribute.Required &
			Attribute.SetMinMax<{
				min: 1;
			}>;
		pathId: Attribute.Integer & Attribute.Required & Attribute.Unique;
		parent: Attribute.Relation<
			'plugin::upload.folder',
			'manyToOne',
			'plugin::upload.folder'
		>;
		children: Attribute.Relation<
			'plugin::upload.folder',
			'oneToMany',
			'plugin::upload.folder'
		>;
		files: Attribute.Relation<
			'plugin::upload.folder',
			'oneToMany',
			'plugin::upload.file'
		>;
		path: Attribute.String &
			Attribute.Required &
			Attribute.SetMinMax<{
				min: 1;
			}>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'plugin::upload.folder',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'plugin::upload.folder',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface PluginContentReleasesRelease extends Schema.CollectionType {
	collectionName: 'strapi_releases';
	info: {
		singularName: 'release';
		pluralName: 'releases';
		displayName: 'Release';
	};
	options: {
		draftAndPublish: false;
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		name: Attribute.String & Attribute.Required;
		releasedAt: Attribute.DateTime;
		actions: Attribute.Relation<
			'plugin::content-releases.release',
			'oneToMany',
			'plugin::content-releases.release-action'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'plugin::content-releases.release',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'plugin::content-releases.release',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface PluginContentReleasesReleaseAction
	extends Schema.CollectionType {
	collectionName: 'strapi_release_actions';
	info: {
		singularName: 'release-action';
		pluralName: 'release-actions';
		displayName: 'Release Action';
	};
	options: {
		draftAndPublish: false;
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		type: Attribute.Enumeration<['publish', 'unpublish']> & Attribute.Required;
		entry: Attribute.Relation<
			'plugin::content-releases.release-action',
			'morphToOne'
		>;
		contentType: Attribute.String & Attribute.Required;
		release: Attribute.Relation<
			'plugin::content-releases.release-action',
			'manyToOne',
			'plugin::content-releases.release'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'plugin::content-releases.release-action',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'plugin::content-releases.release-action',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface PluginI18NLocale extends Schema.CollectionType {
	collectionName: 'i18n_locale';
	info: {
		singularName: 'locale';
		pluralName: 'locales';
		collectionName: 'locales';
		displayName: 'Locale';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		name: Attribute.String &
			Attribute.SetMinMax<{
				min: 1;
				max: 50;
			}>;
		code: Attribute.String & Attribute.Unique;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'plugin::i18n.locale',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'plugin::i18n.locale',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface PluginUsersPermissionsPermission
	extends Schema.CollectionType {
	collectionName: 'up_permissions';
	info: {
		name: 'permission';
		description: '';
		singularName: 'permission';
		pluralName: 'permissions';
		displayName: 'Permission';
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		action: Attribute.String & Attribute.Required;
		role: Attribute.Relation<
			'plugin::users-permissions.permission',
			'manyToOne',
			'plugin::users-permissions.role'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'plugin::users-permissions.permission',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'plugin::users-permissions.permission',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface PluginUsersPermissionsRole extends Schema.CollectionType {
	collectionName: 'up_roles';
	info: {
		name: 'role';
		description: '';
		singularName: 'role';
		pluralName: 'roles';
		displayName: 'Role';
	};
	pluginOptions: {
		'content-manager': {
			visible: false;
		};
		'content-type-builder': {
			visible: false;
		};
	};
	attributes: {
		name: Attribute.String &
			Attribute.Required &
			Attribute.SetMinMaxLength<{
				minLength: 3;
			}>;
		description: Attribute.String;
		type: Attribute.String & Attribute.Unique;
		permissions: Attribute.Relation<
			'plugin::users-permissions.role',
			'oneToMany',
			'plugin::users-permissions.permission'
		>;
		users: Attribute.Relation<
			'plugin::users-permissions.role',
			'oneToMany',
			'plugin::users-permissions.user'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'plugin::users-permissions.role',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'plugin::users-permissions.role',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface PluginUsersPermissionsUser extends Schema.CollectionType {
	collectionName: 'up_users';
	info: {
		name: 'user';
		description: '';
		singularName: 'user';
		pluralName: 'users';
		displayName: 'User';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		username: Attribute.String &
			Attribute.Required &
			Attribute.Unique &
			Attribute.SetMinMaxLength<{
				minLength: 3;
			}>;
		email: Attribute.Email &
			Attribute.Required &
			Attribute.SetMinMaxLength<{
				minLength: 6;
			}>;
		provider: Attribute.String;
		password: Attribute.Password &
			Attribute.Private &
			Attribute.SetMinMaxLength<{
				minLength: 6;
			}>;
		resetPasswordToken: Attribute.String & Attribute.Private;
		confirmationToken: Attribute.String & Attribute.Private;
		confirmed: Attribute.Boolean & Attribute.DefaultTo<false>;
		blocked: Attribute.Boolean & Attribute.DefaultTo<false>;
		role: Attribute.Relation<
			'plugin::users-permissions.user',
			'manyToOne',
			'plugin::users-permissions.role'
		>;
		active: Attribute.Boolean & Attribute.DefaultTo<true>;
		projects: Attribute.Relation<
			'plugin::users-permissions.user',
			'manyToMany',
			'api::project.project'
		>;
		firstName: Attribute.String & Attribute.Required;
		lastName: Attribute.String & Attribute.Required;
		country: Attribute.String;
		contactNumber: Attribute.String;
		dateOfLastPasswordUpdate: Attribute.DateTime;
		user_licenses_admin: Attribute.Relation<
			'plugin::users-permissions.user',
			'oneToMany',
			'api::user-license.user-license'
		>;
		user_licenses_member: Attribute.Relation<
			'plugin::users-permissions.user',
			'oneToOne',
			'api::user-license.user-license'
		>;
		pending_confirmation_license: Attribute.Relation<
			'plugin::users-permissions.user',
			'oneToOne',
			'api::user-license.user-license'
		>;
		billingAddress: Attribute.Component<'user.billing-address'>;
		billingDetails: Attribute.Component<'user.billing-details'>;
		experiments: Attribute.Relation<
			'plugin::users-permissions.user',
			'oneToMany',
			'api::experiment.experiment'
		>;
		user_analytic: Attribute.Relation<
			'plugin::users-permissions.user',
			'oneToOne',
			'api::user-analytic.user-analytic'
		>;
		heartbeat: Attribute.Relation<
			'plugin::users-permissions.user',
			'oneToOne',
			'api::heartbeat.heartbeat'
		>;
		previousEmail: Attribute.Email;
		stripeCustomerId: Attribute.String;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'plugin::users-permissions.user',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'plugin::users-permissions.user',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiAccountLicenseAccountLicense extends Schema.CollectionType {
	collectionName: 'account_licenses';
	info: {
		singularName: 'account-license';
		pluralName: 'account-licenses';
		displayName: 'Account License';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		account: Attribute.Enumeration<
			['Regular', 'Academic', 'Team', 'Classroom']
		>;
		license: Attribute.Enumeration<
			['Standard', 'Basic', 'Advanced', 'Classroom']
		>;
		period: Attribute.Enumeration<
			[
				'WEEKLY_1',
				'WEEKLY_2',
				'MONTHLY_1',
				'MONTHLY_2',
				'MONTHLY_3',
				'MONTHLY_6',
				'YEARLY_1',
				'YEARLY_3'
			]
		>;
		price: Attribute.Decimal;
		user_licenses: Attribute.Relation<
			'api::account-license.account-license',
			'oneToMany',
			'api::user-license.user-license'
		>;
		stripe_price_id: Attribute.String;
		price_label: Attribute.String;
		duration_in_days: Attribute.Integer;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::account-license.account-license',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::account-license.account-license',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiClusterSettingClusterSetting extends Schema.SingleType {
	collectionName: 'cluster_settings';
	info: {
		singularName: 'cluster-setting';
		pluralName: 'cluster-settings';
		displayName: 'Cluster Setting';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		user_count_timeout: Attribute.Integer &
			Attribute.Required &
			Attribute.Unique &
			Attribute.SetMinMax<{
				min: 1;
				max: 720;
			}> &
			Attribute.DefaultTo<1>;
		user_cleanup_window: Attribute.Integer &
			Attribute.Required &
			Attribute.DefaultTo<2>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::cluster-setting.cluster-setting',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::cluster-setting.cluster-setting',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiContactUsTopicContactUsTopic extends Schema.CollectionType {
	collectionName: 'contact_us_topics';
	info: {
		singularName: 'contact-us-topic';
		pluralName: 'contact-us-topics';
		displayName: 'Contact Us Topic';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		topic: Attribute.String;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::contact-us-topic.contact-us-topic',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::contact-us-topic.contact-us-topic',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiCpuAnalyticCpuAnalytic extends Schema.CollectionType {
	collectionName: 'cpu_analytics';
	info: {
		singularName: 'cpu-analytic';
		pluralName: 'cpu-analytics';
		displayName: 'Cpu Analytic';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		date: Attribute.Date;
		count: Attribute.Integer;
		total_hours: Attribute.Decimal;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::cpu-analytic.cpu-analytic',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::cpu-analytic.cpu-analytic',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiDemoExperimentDemoExperiment extends Schema.CollectionType {
	collectionName: 'demo_experiments';
	info: {
		singularName: 'demo-experiment';
		pluralName: 'demo-experiments';
		displayName: 'Demo Experiment';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		name: Attribute.String;
		script: Attribute.Text;
		type: Attribute.Enumeration<['script', 'design', 'csv']>;
		demo_folder: Attribute.Relation<
			'api::demo-experiment.demo-experiment',
			'manyToOne',
			'api::demo-folder.demo-folder'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::demo-experiment.demo-experiment',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::demo-experiment.demo-experiment',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
	};
}

export interface ApiDemoFolderDemoFolder extends Schema.CollectionType {
	collectionName: 'demo_folders';
	info: {
		singularName: 'demo-folder';
		pluralName: 'demo-folders';
		displayName: 'Demo Folder';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		name: Attribute.String;
		demo_experiments: Attribute.Relation<
			'api::demo-folder.demo-folder',
			'oneToMany',
			'api::demo-experiment.demo-experiment'
		>;
		demo_project: Attribute.Relation<
			'api::demo-folder.demo-folder',
			'manyToOne',
			'api::demo-project.demo-project'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::demo-folder.demo-folder',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::demo-folder.demo-folder',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
	};
}

export interface ApiDemoProjectDemoProject extends Schema.CollectionType {
	collectionName: 'demo_projects';
	info: {
		singularName: 'demo-project';
		pluralName: 'demo-projects';
		displayName: 'Demo Project';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		name: Attribute.String;
		demo_folders: Attribute.Relation<
			'api::demo-project.demo-project',
			'oneToMany',
			'api::demo-folder.demo-folder'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::demo-project.demo-project',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::demo-project.demo-project',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
	};
}

export interface ApiExperimentExperiment extends Schema.CollectionType {
	collectionName: 'experiments';
	info: {
		singularName: 'experiment';
		pluralName: 'experiments';
		displayName: 'Experiment';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		status: Attribute.Enumeration<
			[
				'default',
				'loading',
				'pending',
				'stopping',
				'stopped',
				'queued',
				'preparing',
				'success',
				'success_new',
				'warning',
				'error'
			]
		> &
			Attribute.DefaultTo<'default'>;
		favourite: Attribute.Boolean & Attribute.DefaultTo<false>;
		script: Attribute.RichText;
		parent: Attribute.Relation<
			'api::experiment.experiment',
			'oneToOne',
			'api::experiment.experiment'
		>;
		logs: Attribute.Relation<
			'api::experiment.experiment',
			'oneToMany',
			'api::log.log'
		>;
		results: Attribute.Relation<
			'api::experiment.experiment',
			'oneToMany',
			'api::experiment-result.experiment-result'
		>;
		folder: Attribute.Relation<
			'api::experiment.experiment',
			'manyToOne',
			'api::experiment-folder.experiment-folder'
		>;
		name: Attribute.String &
			Attribute.Required &
			Attribute.DefaultTo<'New Experiment'>;
		evaluation: Attribute.Integer;
		invalidDesigns: Attribute.Integer;
		scriptStartTime: Attribute.DateTime;
		scriptEndTime: Attribute.DateTime;
		type: Attribute.Enumeration<['script', 'result']> &
			Attribute.DefaultTo<'script'>;
		format: Attribute.Component<'setting.format', true>;
		sort: Attribute.Component<'setting.format-order', true>;
		users_permissions_user: Attribute.Relation<
			'api::experiment.experiment',
			'manyToOne',
			'plugin::users-permissions.user'
		>;
		user_analytic: Attribute.Relation<
			'api::experiment.experiment',
			'manyToOne',
			'api::user-analytic.user-analytic'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::experiment.experiment',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::experiment.experiment',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiExperimentFolderExperimentFolder
	extends Schema.CollectionType {
	collectionName: 'experiment_folders';
	info: {
		singularName: 'experiment-folder';
		pluralName: 'experiment-folders';
		displayName: 'Experiment Folder';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		name: Attribute.String;
		project: Attribute.Relation<
			'api::experiment-folder.experiment-folder',
			'manyToOne',
			'api::project.project'
		>;
		experiments: Attribute.Relation<
			'api::experiment-folder.experiment-folder',
			'oneToMany',
			'api::experiment.experiment'
		>;
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::experiment-folder.experiment-folder',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::experiment-folder.experiment-folder',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiExperimentResultExperimentResult
	extends Schema.CollectionType {
	collectionName: 'experiment_results';
	info: {
		singularName: 'experiment-result';
		pluralName: 'experiment-results';
		displayName: 'Experiment Result';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		experiment: Attribute.Relation<
			'api::experiment-result.experiment-result',
			'manyToOne',
			'api::experiment.experiment'
		>;
		data: Attribute.JSON;
		evaluation: Attribute.Integer;
		efficiency: Attribute.Float;
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::experiment-result.experiment-result',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::experiment-result.experiment-result',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiFaqFaq extends Schema.CollectionType {
	collectionName: 'faqs';
	info: {
		singularName: 'faq';
		pluralName: 'faqs';
		displayName: 'FAQ';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		question: Attribute.Text;
		answer: Attribute.Text;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<'api::faq.faq', 'oneToOne', 'admin::user'> &
			Attribute.Private;
		updatedBy: Attribute.Relation<'api::faq.faq', 'oneToOne', 'admin::user'> &
			Attribute.Private;
	};
}

export interface ApiHeartbeatHeartbeat extends Schema.CollectionType {
	collectionName: 'heartbeats';
	info: {
		singularName: 'heartbeat';
		pluralName: 'heartbeats';
		displayName: 'Heartbeat';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		last_heartbeat: Attribute.DateTime;
		users_permissions_user: Attribute.Relation<
			'api::heartbeat.heartbeat',
			'oneToOne',
			'plugin::users-permissions.user'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::heartbeat.heartbeat',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::heartbeat.heartbeat',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
	};
}

export interface ApiLogLog extends Schema.CollectionType {
	collectionName: 'logs';
	info: {
		singularName: 'log';
		pluralName: 'logs';
		displayName: 'Log';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		data: Attribute.Text;
		experiment: Attribute.Relation<
			'api::log.log',
			'manyToOne',
			'api::experiment.experiment'
		>;
		type: Attribute.String;
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<'api::log.log', 'oneToOne', 'admin::user'> &
			Attribute.Private;
		updatedBy: Attribute.Relation<'api::log.log', 'oneToOne', 'admin::user'> &
			Attribute.Private;
	};
}

export interface ApiNotificationNotification extends Schema.CollectionType {
	collectionName: 'notifications';
	info: {
		singularName: 'notification';
		pluralName: 'notifications';
		displayName: 'Notification';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		message: Attribute.Text;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::notification.notification',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::notification.notification',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
	};
}

export interface ApiProjectProject extends Schema.CollectionType {
	collectionName: 'projects';
	info: {
		singularName: 'project';
		pluralName: 'projects';
		displayName: 'Project';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		name: Attribute.String;
		users: Attribute.Relation<
			'api::project.project',
			'manyToMany',
			'plugin::users-permissions.user'
		>;
		folders: Attribute.Relation<
			'api::project.project',
			'oneToMany',
			'api::experiment-folder.experiment-folder'
		>;
		isDemoProject: Attribute.Boolean;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::project.project',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::project.project',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiStripeInvoiceStripeInvoice extends Schema.CollectionType {
	collectionName: 'stripe_invoices';
	info: {
		singularName: 'stripe-invoice';
		pluralName: 'stripe-invoices';
		displayName: 'Stripe Invoices';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		payment_intent: Attribute.String & Attribute.Unique;
		status: Attribute.Enumeration<
			['draft', 'open', 'paid', 'uncollectible', 'void']
		>;
		invoice_url: Attribute.String;
		user_licenses: Attribute.Relation<
			'api::stripe-invoice.stripe-invoice',
			'oneToMany',
			'api::user-license.user-license'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::stripe-invoice.stripe-invoice',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::stripe-invoice.stripe-invoice',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiSyncControllerSyncController extends Schema.CollectionType {
	collectionName: 'sync_controllers';
	info: {
		singularName: 'sync-controller';
		pluralName: 'sync-controllers';
		displayName: 'Sync Controller';
		description: '';
	};
	options: {
		draftAndPublish: true;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		is_enabled: Attribute.Boolean;
		sync_target: Attribute.String;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		publishedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::sync-controller.sync-controller',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::sync-controller.sync-controller',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiTutorialVideoTutorialVideo extends Schema.CollectionType {
	collectionName: 'tutorial_videos';
	info: {
		singularName: 'tutorial-video';
		pluralName: 'tutorial-videos';
		displayName: 'Tutorial Video';
		description: '';
	};
	options: {
		draftAndPublish: true;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		title: Attribute.String;
		url: Attribute.String;
		description: Attribute.Text;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		publishedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::tutorial-video.tutorial-video',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::tutorial-video.tutorial-video',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiUserAnalyticUserAnalytic extends Schema.CollectionType {
	collectionName: 'user_analytics';
	info: {
		singularName: 'user-analytic';
		pluralName: 'user-analytics';
		displayName: 'User Analytic';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		users_permissions_user: Attribute.Relation<
			'api::user-analytic.user-analytic',
			'oneToOne',
			'plugin::users-permissions.user'
		>;
		cpu_week_hours: Attribute.Decimal;
		cpu_month_hours: Attribute.Decimal;
		cpu_year_hours: Attribute.Decimal;
		experiments: Attribute.Relation<
			'api::user-analytic.user-analytic',
			'oneToMany',
			'api::experiment.experiment'
		>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::user-analytic.user-analytic',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::user-analytic.user-analytic',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

export interface ApiUserLicenseUserLicense extends Schema.CollectionType {
	collectionName: 'user_licenses';
	info: {
		singularName: 'user-license';
		pluralName: 'user-licenses';
		displayName: 'User License';
		description: '';
	};
	options: {
		draftAndPublish: false;
	};
	attributes: {
		_softDeletedAt: Attribute.DateTime & Attribute.Private;
		_softDeletedById: Attribute.Integer & Attribute.Private;
		_softDeletedByType: Attribute.String & Attribute.Private;
		account_license: Attribute.Relation<
			'api::user-license.user-license',
			'manyToOne',
			'api::account-license.account-license'
		>;
		start_date: Attribute.Date;
		expiry_date: Attribute.Date;
		license_number: Attribute.String & Attribute.Unique;
		license_name: Attribute.String;
		admin: Attribute.Relation<
			'api::user-license.user-license',
			'manyToOne',
			'plugin::users-permissions.user'
		>;
		member: Attribute.Relation<
			'api::user-license.user-license',
			'oneToOne',
			'plugin::users-permissions.user'
		>;
		school_name: Attribute.String;
		payment_intent: Attribute.String;
		pending_confirmation_user: Attribute.Relation<
			'api::user-license.user-license',
			'oneToOne',
			'plugin::users-permissions.user'
		>;
		comment: Attribute.Text;
		stripe_invoice: Attribute.Relation<
			'api::user-license.user-license',
			'manyToOne',
			'api::stripe-invoice.stripe-invoice'
		>;
		status: Attribute.Enumeration<['active', 'unassigned', 'expired']>;
		createdAt: Attribute.DateTime;
		updatedAt: Attribute.DateTime;
		createdBy: Attribute.Relation<
			'api::user-license.user-license',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
		updatedBy: Attribute.Relation<
			'api::user-license.user-license',
			'oneToOne',
			'admin::user'
		> &
			Attribute.Private;
	};
}

declare module '@strapi/types' {
	export module Shared {
		export interface ContentTypes {
			'admin::permission': AdminPermission;
			'admin::user': AdminUser;
			'admin::role': AdminRole;
			'admin::api-token': AdminApiToken;
			'admin::api-token-permission': AdminApiTokenPermission;
			'admin::transfer-token': AdminTransferToken;
			'admin::transfer-token-permission': AdminTransferTokenPermission;
			'plugin::upload.file': PluginUploadFile;
			'plugin::upload.folder': PluginUploadFolder;
			'plugin::content-releases.release': PluginContentReleasesRelease;
			'plugin::content-releases.release-action': PluginContentReleasesReleaseAction;
			'plugin::i18n.locale': PluginI18NLocale;
			'plugin::users-permissions.permission': PluginUsersPermissionsPermission;
			'plugin::users-permissions.role': PluginUsersPermissionsRole;
			'plugin::users-permissions.user': PluginUsersPermissionsUser;
			'api::account-license.account-license': ApiAccountLicenseAccountLicense;
			'api::cluster-setting.cluster-setting': ApiClusterSettingClusterSetting;
			'api::contact-us-topic.contact-us-topic': ApiContactUsTopicContactUsTopic;
			'api::cpu-analytic.cpu-analytic': ApiCpuAnalyticCpuAnalytic;
			'api::demo-experiment.demo-experiment': ApiDemoExperimentDemoExperiment;
			'api::demo-folder.demo-folder': ApiDemoFolderDemoFolder;
			'api::demo-project.demo-project': ApiDemoProjectDemoProject;
			'api::experiment.experiment': ApiExperimentExperiment;
			'api::experiment-folder.experiment-folder': ApiExperimentFolderExperimentFolder;
			'api::experiment-result.experiment-result': ApiExperimentResultExperimentResult;
			'api::faq.faq': ApiFaqFaq;
			'api::heartbeat.heartbeat': ApiHeartbeatHeartbeat;
			'api::log.log': ApiLogLog;
			'api::notification.notification': ApiNotificationNotification;
			'api::project.project': ApiProjectProject;
			'api::stripe-invoice.stripe-invoice': ApiStripeInvoiceStripeInvoice;
			'api::sync-controller.sync-controller': ApiSyncControllerSyncController;
			'api::tutorial-video.tutorial-video': ApiTutorialVideoTutorialVideo;
			'api::user-analytic.user-analytic': ApiUserAnalyticUserAnalytic;
			'api::user-license.user-license': ApiUserLicenseUserLicense;
		}
	}
}
