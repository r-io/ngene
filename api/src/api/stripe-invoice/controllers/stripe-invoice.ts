/**
 * stripe-invoice controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::stripe-invoice.stripe-invoice', ({ strapi }) => ({
  refreshInvoiceUrl: async (ctx) => {
    try {
      const { id } = ctx.params;
      
      if (!id) {
        return ctx.badRequest('Invoice ID is required');
      }

      const result = await strapi.service('api::stripe-invoice.stripe-invoice').refreshInvoiceUrl(id);
      
      return ctx.send({
        success: true,
        data: result
      }, 200);
    } catch (error) {
      strapi.log.error('Error refreshing invoice URL in controller:');
      strapi.log.error(error);
      return ctx.badRequest(error.message);
    }
  }
}));
