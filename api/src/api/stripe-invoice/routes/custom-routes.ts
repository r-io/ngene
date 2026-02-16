/**
 * Custom routes for stripe-invoice
 */
export default {
  routes: [
    {
      method: 'PUT',
      path: '/stripe-invoices/:id/refresh',
      handler: 'stripe-invoice.refreshInvoiceUrl',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
}; 