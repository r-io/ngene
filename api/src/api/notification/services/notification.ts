/**
 * notification service
 */

import fs from 'fs';
import path from 'path';

import { factories } from '@strapi/strapi';
import handlebars from 'handlebars';
import juice from 'juice';

export default factories.createCoreService(
	'api::notification.notification',
	// @ts-ignore
	({ strapi }) => ({
		async sendLicenseAboutToExpireEmail(data) {
			const { firstName, lastName, email } = data;

			const rootDir = path.join(__dirname, '..', '..', '..', '..', '..');

			const templateFile = fs.readFileSync(
				path.join(rootDir, 'templates/licenseAboutToExpire.hbs'),
				'utf-8'
			);

			const css = fs.readFileSync(
				path.join(rootDir, 'public/styles/styles.css'),
				'utf-8'
			);

			const template = handlebars.compile(templateFile);

			const html = template({
				firstName,
				lastName,
				email,
				CLIENT_URL: process.env.FRONTEND_URL,
			});

			const emailTemplate = {
				subject: 'Your trial Ngene licence is expiring soon',
				text: 'text',
				from: 'contact@choice-metrics.com',
				replyTo: 'contact@choice-metrics.com',
				html: juice(html, {
					removeStyleTags: true,
					preserveMediaQueries: true,
					extraCss: css,
				}),
			};

			await strapi.plugins['email'].services.email.sendTemplatedEmail(
				{
					to: email,
				},
				emailTemplate
			);
		},
		async sendNewSingleLicenseEmail(data) {
			const { firstName, email, confirmationURL } = data;

			const rootDir = path.join(__dirname, '..', '..', '..', '..', '..');

			const templateFile = fs.readFileSync(
				path.join(rootDir, 'templates/newSingleLicense.hbs'),
				'utf-8'
			);

			const css = fs.readFileSync(
				path.join(rootDir, 'public/styles/styles.css'),
				'utf-8'
			);

			const template = handlebars.compile(templateFile);

			const html = template({
				firstName,
				email,
				confirmationURL,
			});

			const emailTemplate = {
				subject: 'Confirmation required for your Ngene account',
				text: 'text',
				from: 'contact@choice-metrics.com',
				replyTo: 'contact@choice-metrics.com',
				html: juice(html, {
					removeStyleTags: true,
					preserveMediaQueries: true,
					extraCss: css,
				}),
			};

			await strapi.plugins['email'].services.email.sendTemplatedEmail(
				{
					to: email,
				},
				emailTemplate
			);
		},

		async sendNewSingleAccountNoLicenseEmail(data) {
			const { firstName, email, confirmationURL } = data;

			const rootDir = path.join(__dirname, '..', '..', '..', '..', '..');

			const templateFile = fs.readFileSync(
				path.join(rootDir, 'templates/newSingleAccountNoLicense.hbs'),
				'utf-8'
			);

			const css = fs.readFileSync(
				path.join(rootDir, 'public/styles/styles.css'),
				'utf-8'
			);

			const template = handlebars.compile(templateFile);

			const html = template({
				firstName,
				email,
				confirmationURL,
			});

			const emailTemplate = {
				subject: 'Confirmation required for your Ngene account',
				text: 'text',
				from: 'contact@choice-metrics.com',
				replyTo: 'contact@choice-metrics.com',
				html: juice(html, {
					removeStyleTags: true,
					preserveMediaQueries: true,
					extraCss: css,
				}),
			};

			await strapi.plugins['email'].services.email.sendTemplatedEmail(
				{
					to: email,
				},
				emailTemplate
			);
		},

		async sendNewMultipleLicenseEmail(data) {
			const { firstName, email, licenseString, confirmationURL } = data;

			const rootDir = path.join(__dirname, '..', '..', '..', '..', '..');

			const templateFile = fs.readFileSync(
				path.join(rootDir, 'templates/newMultipleLicense.hbs'),
				'utf-8'
			);

			const css = fs.readFileSync(
				path.join(rootDir, 'public/styles/styles.css'),
				'utf-8'
			);

			const template = handlebars.compile(templateFile);

			const html = template({
				firstName,
				email,
				licenseString,
				confirmationURL,
			});

			const emailTemplate = {
				subject: 'Confirmation required for your Ngene account',
				text: 'text',
				from: 'contact@choice-metrics.com',
				replyTo: 'contact@choice-metrics.com',
				html: juice(html, {
					removeStyleTags: true,
					preserveMediaQueries: true,
					extraCss: css,
				}),
			};

			await strapi.plugins['email'].services.email.sendTemplatedEmail(
				{
					to: email,
				},
				emailTemplate
			);
		},
		async sendNewLicenseInviteEmail(data) {
			const { firstName, email, confirmationURL } = data;

			const rootDir = path.join(__dirname, '..', '..', '..', '..', '..');

			const templateFile = fs.readFileSync(
				path.join(rootDir, 'templates/newLicenseInvite.hbs'),
				'utf-8'
			);

			const css = fs.readFileSync(
				path.join(rootDir, 'public/styles/styles.css'),
				'utf-8'
			);

			const template = handlebars.compile(templateFile);

			const html = template({
				firstName,
				email,
				confirmationURL,
			});

			const emailTemplate = {
				subject: 'Confirmation required for your Ngene account',
				text: 'text',
				from: 'contact@choice-metrics.com',
				replyTo: 'contact@choice-metrics.com',
				html: juice(html, {
					removeStyleTags: true,
					preserveMediaQueries: true,
					extraCss: css,
				}),
			};

			await strapi.plugins['email'].services.email.sendTemplatedEmail(
				{
					to: email,
				},
				emailTemplate
			);
		},
		async sendUpdateLicenseInviteEmail(data) {
			const {
				firstName,
				email,
				adminFirstName,
				adminLastName,
				confirmationURL,
			} = data;

			const rootDir = path.join(__dirname, '..', '..', '..', '..', '..');

			const templateFile = fs.readFileSync(
				path.join(rootDir, 'templates/updateLicenseInvite.hbs'),
				'utf-8'
			);

			const css = fs.readFileSync(
				path.join(rootDir, 'public/styles/styles.css'),
				'utf-8'
			);

			const template = handlebars.compile(templateFile);

			const html = template({
				firstName,
				email,
				confirmationURL,
				adminFirstName,
				adminLastName,
			});

			const emailTemplate = {
				subject: 'Confirmation required for your Ngene account',
				text: 'text',
				from: 'contact@choice-metrics.com',
				replyTo: 'contact@choice-metrics.com',
				html: juice(html, {
					removeStyleTags: true,
					preserveMediaQueries: true,
					extraCss: css,
				}),
			};

			await strapi.plugins['email'].services.email.sendTemplatedEmail(
				{
					to: email,
				},
				emailTemplate
			);
		},
		async sendContactUsEmail(data) {
			const { firstName, email, subject, message, topic } = data;

			const rootDir = path.join(__dirname, '..', '..', '..', '..', '..');

			const templateFile = fs.readFileSync(
				path.join(rootDir, 'templates/contactUsNotification.hbs'),
				'utf-8'
			);

			const css = fs.readFileSync(
				path.join(rootDir, 'public/styles/styles.css'),
				'utf-8'
			);

			const template = handlebars.compile(templateFile);

			const html = template({
				firstName,
				email,
				subject,
				message,
				topic,
			});

			const emailTemplate = {
				subject: `Contact us - ${JSON.stringify(subject)}`,
				text: 'text',
				from: 'contact@choice-metrics.com',
				replyTo: email,
				html: juice(html, {
					removeStyleTags: true,
					preserveMediaQueries: true,
					extraCss: css,
				}),
			};

			await strapi.plugins['email'].services.email.sendTemplatedEmail(
				{
					to: process.env.DEFAULT_EMAIL,
				},
				emailTemplate
			);
		},
		async sendContactUsClientEmail(data) {
			const { firstName, email, subject, message, topic } = data;

			const rootDir = path.join(__dirname, '..', '..', '..', '..', '..');

			const templateFile = fs.readFileSync(
				path.join(rootDir, 'templates/contactUsClientNotification.hbs'),
				'utf-8'
			);

			const css = fs.readFileSync(
				path.join(rootDir, 'public/styles/styles.css'),
				'utf-8'
			);

			const template = handlebars.compile(templateFile);

			const html = template({
				firstName,
				email,
				subject,
				message,
				topic,
			});

			const emailTemplate = {
				subject: "Contact us - We've received your message regarding Ngene",
				text: 'text',
				from: 'contact@choice-metrics.com',
				replyTo: email,
				html: juice(html, {
					removeStyleTags: true,
					preserveMediaQueries: true,
					extraCss: css,
				}),
			};

			await strapi.plugins['email'].services.email.sendTemplatedEmail(
				{
					to: email,
				},
				emailTemplate
			);
		},
	})
);
