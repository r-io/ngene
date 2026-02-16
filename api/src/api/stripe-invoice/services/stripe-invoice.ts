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

	syncAllStripeInvoices: async () => {

    try{
    // Get the list of stripe invoices
    let invoices: Stripe.Invoice[];
    await stripe.invoices
    .list()
    .then((invoicesList) => {
      invoices = invoicesList.data;
    });

    // For each invoice we need to match a user-license

    for(const invoice of invoices){
      strapi.log.debug('invoice count');

      // If the invoice exist already in the stripe invoice collection
      // skip it.
      const strapiStripeInvoice = await strapi.entityService.findMany(
        'api::stripe-invoice.stripe-invoice',
        {
          filters:{
            payment_intent: invoice.payment_intent.toString(),
          }
        }
      );

      // If there is any match to the invoice you are currently 
      // trying to sync then skip that invoice as the payment intent
      // exists
      if(strapiStripeInvoice.length>0){
        strapi.log.debug(JSON.stringify(strapiStripeInvoice));
        strapi.log.debug('Existing invoice found');
        strapi.log.debug(invoice.payment_intent.toString());
        continue;
      }


      // Find the user license 
      // there could be multiple users licenses matching an invoice
      // these will need to be accounted for currently only a single
      // user-license gets linked to an invoice.
      const userLicenses = await strapi.entityService.findMany(
				'api::user-license.user-license',
				{
          filters: {
            payment_intent: invoice.payment_intent.toString(),
          },
				}
			);

      // Convert the userLicenses to an array of ids
      // So the stripe invoice links back to all user-licenses that 
      // were purchased with it.
      const userLicenseIds = userLicenses.map(license => license.id);

      // const userLicense = userLicenses.map((license)=>license.id).toList();

      // If we fail to find a userLicense matching the invoice
      // skip this invoice
      // - We do not need to skip invoices without assigned user license
      // as we want to track all purchases
      // if(userLicenses.length===0){
      //   strapi.log.debug('No matching user license for this invoice');
      //   continue;
      // }

      // create an entry with a link to the user-license
      const data = {
        payment_intent: invoice.payment_intent.toString(),
        status: invoice.status,
        invoice_url: invoice.hosted_invoice_url,
        user_licenses: null,
      };

      // Conditionally add `user_license` if it exists
      if (userLicenseIds) {
        strapi.log.debug('User liceense found');
        strapi.log.debug(JSON.stringify(userLicenseIds));
        data.user_licenses = userLicenseIds;
      }

      strapi.log.debug('data');
      strapi.log.debug(JSON.stringify(data));

      // create an entry with a link to the user-license
      const response = await strapi.entityService.create(
				'api::stripe-invoice.stripe-invoice',
				{
					data: data
				}
			);
    }
      strapi.log.debug('end');
      return;
    }catch(e){
      strapi.log.debug('Stripe invoice sync error');
      strapi.log.debug(e);
    }
		  return ;
	},

  updateStripeInvoices: async()=>{
    try{
      // Get the list of stripe-invoices where there is no invoice_url
      let stripeInvoices=
      await strapi.entityService.findMany(
        'api::stripe-invoice.stripe-invoice',
        {
          populate:{
            user_licenses:{
              populate:{
                admin:true,
              }
            }
          },
          filters: {
            invoice_url: '',
          },
        }
      );
  
      // For each invoice we need to match a user-license
  
      for(const invoice of stripeInvoices){

        const customers = await stripe.customers.list({
          email: invoice.user_licenses[0].admin.email,
        });
        
        // Get the invoice from stripe.
        const latestInvoice =
            await stripe.invoices.list({
              customer:customers.data[0].id,
            });

        // update an entry with a link to the user-license
        // invoices are sorted by newest -> oldest 0 is the latest invoice for the user.

        // at this point we ned to check if the payment intent matches to be sure we are not 
        // using a prior invoice assigned to the same user.
        let data;
        if(invoice.payment_intent === latestInvoice.data[0].payment_intent.toString()){
          data = {
            status: latestInvoice.data[0].status,
            invoice_url: latestInvoice.data[0].hosted_invoice_url,
          };
        }else{
          continue;
        }

  
        // create an entry with a link to the user-license
        const response = await strapi.entityService.update(
          'api::stripe-invoice.stripe-invoice',
          invoice.id,
          {
            data: data
          }
        );
      }

        return;
      }catch(e){
        strapi.log.debug('Stripe-invoice update error');
        strapi.log.debug(e);
      }
        return ;
  },

  refreshInvoiceUrl: async (invoiceId) => {
    try {
      if (!invoiceId) {
        throw new ApplicationError('Invoice ID is required');
      }

      // Get the invoice details from strapi
      const strapiInvoice = await strapi.entityService.findOne(
        'api::stripe-invoice.stripe-invoice',
        invoiceId
      );

      if (!strapiInvoice) {
        throw new ApplicationError('Invoice not found');
      }

      if (!strapiInvoice.payment_intent) {
        throw new ApplicationError('No payment_intent found for this invoice');
      }

      // First, retrieve the payment intent from Stripe
      const paymentIntent = await stripe.paymentIntents.retrieve(strapiInvoice.payment_intent);
      
      if (!paymentIntent.invoice) {
        throw new ApplicationError('No invoice associated with this payment intent');
      }
      
      // Retrieve the invoice using the invoice ID from the payment intent
      const stripeInvoice = await stripe.invoices.retrieve(
        typeof paymentIntent.invoice === 'string' 
          ? paymentIntent.invoice 
          : paymentIntent.invoice.id
      );
      
      // Update the invoice URL in Strapi
      const updatedInvoice = await strapi.entityService.update(
        'api::stripe-invoice.stripe-invoice',
        invoiceId,
        {
          data: {
            status: stripeInvoice.status,
            invoice_url: stripeInvoice.hosted_invoice_url,
          }
        }
      );

      return updatedInvoice;
    } catch (error) {
      strapi.log.error('Error refreshing invoice URL:');
      strapi.log.error(error);
      throw error;
    }
  },

})
);
