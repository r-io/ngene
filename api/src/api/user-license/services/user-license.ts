/**
 * stripe-invoice service
 */
import { Stripe } from "stripe";

const stripe = new Stripe(process.env.STRIPE_KEY, { apiVersion: '2025-02-24.acacia' });

import { factories } from '@strapi/strapi';
import { errors } from '@strapi/utils';

const { ApplicationError } = errors;

export default factories.createCoreService(
	'api::stripe-invoice.stripe-invoice',
	({ strapi }) => ({

    updateLicenseStatus: async (licenseId) => {
      if (!licenseId) return;

      // Fetch the current license data
      const license = await strapi.entityService.findOne('api::user-license.user-license',
        licenseId,
        {
          fields: ['expiry_date'],
          populate: {
            member: true
          }
        }
      );

      if (!license || !license.expiry_date) return;

      const today = new Date();
      const expiry = new Date(license.expiry_date);
      
      // Check if has member
      const hasMember = license.member;

      // Determine status based on conditions
      let newStatus = null;

      if (!hasMember) {
        newStatus = 'unassigned';
      } else if (expiry <= today) {
        newStatus = 'expired';
      } else {
        newStatus = 'active';
      }

      // Update the status if it needs to change
      if (newStatus) {
        strapi.log.debug(`Updating license ${licenseId} status to: ${newStatus}`);
        await strapi.db.query('api::user-license.user-license').update({
          where: { id: licenseId },
          data: { status: newStatus }
        });
      }

      return newStatus;
    }
  })
);