import React, { useEffect, useState } from 'react';
import { pdfjs } from 'react-pdf';

import Html from 'react-pdf-html';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

import { Document, PDFViewer, Page } from '@react-pdf/renderer';
import { useGetUserMutation } from 'redux/api/authAPI';
import {
	useGetBillingAddressMutation,
	useGetBillingDetailsMutation,
	useGetInvoiceDetailsMutation,
	useGetTaxRateDetailsMutation,
} from 'redux/api/invoiceUpdateAPI';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import { loadUser } from 'redux/slices/userSlice';
import { IBillingAddress, IBillingDetails } from 'types/Auth';
import { IStripeLinesDataObj } from 'types/StripeInvoice';

interface IUpdatedInvoiceDialog {
	invoiceId: string;
}

const UpdatedInvoiceDialog: React.FC<IUpdatedInvoiceDialog> = ({
	invoiceId,
}) => {
	// 1. Fetch stripe invoice details
	// 2. Use details to populate pdf
	// 3. Use strapi billing details to replace existing fields
	// 3. Render pdf

	const activeUser = useAppSelector((state) => state.user);
	const dispatch = useAppDispatch();

	// Strapi
	const [getUser, { data: userData, isSuccess: userIsSuccess }] =
		useGetUserMutation();

	const [
		getUpdatedCustomerAddress,
		{ data: customerAddressData, isSuccess: customerAddressDataIsSuccess },
	] = useGetBillingAddressMutation();

	const [
		getUpdatedCustomerStrapiBusinessDetails,
		{
			data: customerStrapiBusinessDetails,
			isSuccess: customerBusinessDetailsIsSuccess,
		},
	] = useGetBillingDetailsMutation();

	const [updatedBillingAddress, setBillingAddresss] =
		useState<IBillingAddress>();
	const [updatedBillingDetails, setBillingDetails] =
		useState<IBillingDetails>();

	// Stripe
	const [getInvoice, { data: invoiceData, isSuccess: invoiceDataIsSuccess }] =
		useGetInvoiceDetailsMutation();

	const [getTaxRates, { data: taxRateData, isSuccess: taxRateDataIsSuccess }] =
		useGetTaxRateDetailsMutation();

	// Set the updated billing address
	useEffect(() => {
		if (!customerAddressDataIsSuccess) {
			getUpdatedCustomerAddress();
		}
		if (customerAddressDataIsSuccess) {
			setBillingAddresss(customerAddressData);
		}
	}, [customerAddressDataIsSuccess, customerAddressData]);

	// Set the updated billing details
	useEffect(() => {
		if (!customerBusinessDetailsIsSuccess) {
			getUpdatedCustomerStrapiBusinessDetails();
		}
		if (customerBusinessDetailsIsSuccess) {
			setBillingDetails(customerStrapiBusinessDetails);
		}
	}, [customerStrapiBusinessDetails, customerBusinessDetailsIsSuccess]);

	useEffect(() => {
		if (userIsSuccess && userData) {
			dispatch(loadUser(userData));
		}
	}, [userIsSuccess, userData]);

	useEffect(() => {
		try {
			if (!invoiceDataIsSuccess) {
				const request = { id: invoiceId };
				getInvoice({ id: invoiceId });
			}
		} catch (e) {
			throw e;
		}
	}, [invoiceDataIsSuccess, invoiceData]);

	useEffect(() => {
		try {
			if (invoiceDataIsSuccess) {
				const taxRateId = invoiceData?.total_tax_amounts[0].tax_rate;
				getTaxRates({ id: taxRateId! });
			}
		} catch (e) {
			throw 'why' + e;
		}
	}, [invoiceData, invoiceDataIsSuccess]);

	useEffect(() => {
		// ReactDOM.render(<App />, document.getElementById('updated-invoice-modal'));
	}, []);

	const receiptNumber = invoiceData?.number;
	const created = _convertUnixTime(invoiceData?.created);
	const dueDate = _convertUnixTime(invoiceData?.due_date);
	const accountTaxId = invoiceData?.account_tax_ids;
	const accountEmail = 'contact@choice-metrics.com';
	const accountName = invoiceData?.account_name;
	const accountAddress =
		'803/118 Alfred Street South Milsons Point New South Wales 2061 Australia';

	const customerName =
		customerStrapiBusinessDetails?.business_name ?? invoiceData?.customer_name;

	const customerEmail = invoiceData?.customer_email;
	const amountDue = _addDecimal(invoiceData?.amount_due);
	const subtotal = _addDecimal(invoiceData?.total);
	const totalExcludingTax = _addDecimal(invoiceData?.total_excluding_tax);
	const defaultTaxRates = invoiceData?.default_tax_rates;
	const total = invoiceData?.total;
	const promoCode= invoiceData?.discount?.coupon?.name??'';
	const amountOff= JSON.stringify(invoiceData?.discount?.coupon?.percent_off??'');
	const discount = _addDecimal(invoiceData?.total_discount_amounts[0]?.amount??0);
	const currency = invoiceData?.currency.toUpperCase();
	const country = invoiceData?.customer_address.country;
	const tax = _addDecimal(invoiceData?.tax);
	const businessDetails = invoiceData?.account_country + ' ' + accountTaxId;

	const taxDescription =
		taxRateData?.display_name +
		' - ' +
		taxRateData?.jurisdiction +
		'(' +
		taxRateData?.percentage +
		'% on $' +
		amountDue +
		')';

	// Using stripe
	const customerTaxIdValue = invoiceData?.customer_tax_ids[0] ?? '';
	const customerTaxIdType = invoiceData?.customer_tax_ids[0]?.type ?? '';
	const stripeCustomerBusinessDetails =
		customerTaxIdType.replaceAll('_', ' ').toLocaleUpperCase() +
		' ' +
		customerTaxIdValue;

	let customerBusinessDetails =
		customerStrapiBusinessDetails?.business_number ??
		stripeCustomerBusinessDetails;

	if (customerBusinessDetails === '') {
		customerBusinessDetails = stripeCustomerBusinessDetails;
	}
	if (customerStrapiBusinessDetails?.purchasing_as_business === false) {
		customerBusinessDetails = '';
	}

	const customerAddressLine1 =
		customerAddressData?.line1 ?? invoiceData?.customer_address.line1;

	const customerAddressLine2 =
		customerAddressData?.line2 ?? invoiceData?.customer_address.line2;

	const customerAddressCity =
		customerAddressData?.city ?? invoiceData?.customer_address.city;

	const customerAddressState =
		customerAddressData?.state ?? invoiceData?.customer_address.state;

	const customerAddressCountry =
		customerAddressData?.country ?? invoiceData?.customer_address.country;

	const customerAddressPostCode =
		customerAddressData?.postal_code ??
		invoiceData?.customer_address.postal_code;

	function _addDecimal(value: number | undefined) {
		if (value === undefined) return 0;
		const currency = value / 100;
		return currency.toFixed(2);
	}

	function _convertUnixTime(
		timeInSecondsFromUnixEpoch: number | undefined | null
	) {
		const isNumber = typeof timeInSecondsFromUnixEpoch === 'number';
		if (!isNumber) return '';
		// Convert seconds to milliseconds by multiplying by 1000
		const milliseconds = timeInSecondsFromUnixEpoch * 1000;
		// Create a new Date object with the milliseconds
		const dateObject = new Date(milliseconds);
		// Format the date as desired, for example:
		return dateObject.toLocaleString('en-US', {
			month: 'long',
			day: 'numeric',
			year: 'numeric',
		}); // Returns a human-readable date and time string
	}

	const styling = ` 
  <style> * {margin:0; padding:0; text-indent:0; }
  body {padding-left:24px; padding-right:24px;}
  h1 { color: black; font-style: normal; font-weight: bold; text-decoration: none; font-size: 18pt; }
  h2 { color: black; font-style: normal; font-weight: 900; text-decoration: none; font-size: 9pt; }
  .s1 { color: black; font-style: normal; font-weight: normal; text-decoration: none; font-size: 9pt; }
  .a { color: black; font-style: normal; font-weight: normal; text-decoration: none; font-size: 9pt; }
  p { color: black; font-style: normal; font-weight: normal; text-decoration: none; font-size: 9pt; margin:0pt; }
  .s2 { color: black; font-style: normal; font-weight: bold; text-decoration: none; font-size: 13.5pt; }
  .s3 { color: #625BFF; font-style: normal; font-weight: bold; text-decoration: underline; font-size: 9pt; }
  .s4 { color: black; font-style: normal; font-weight: normal; text-decoration: none; font-size: 9pt; }
  .s5 { color: black; font-style: normal; font-weight: normal; text-decoration: none; font-size: 7.5pt; }
  .s6 { color: black; font-style: normal; font-weight: bold; text-decoration: none; font-size: 9pt; }
  .s7 { color: black; font-style: normal; font-weight: normal; text-decoration: none; font-size: 7.5pt; }
  table, tbody { overflow: visible; }
  </style>
  `;

	const billerAndCustomerDetails = `
  <html >
    <body >
      ${styling}

      <p style="padding-top: 9pt;text-indent: 0pt;text-align: left;"><br></p>
      <p style="text-indent: 0pt;text-align: left;"><span></span></p>
      <p></p>
      <h1 style="padding-left: 5pt;text-indent: 0pt;text-align: left;">Tax Invoice</h1>
      <p style="padding-top: 9pt;text-indent: 0pt;text-align: left;"><br></p>
      <!-- Invoice details -->
      <h2 style="padding-top: 17pt;padding-left: 5pt;text-indent: 0pt;text-align: left;">Invoice number ${receiptNumber}</h2>
      <p class="s1" style="padding-top: 2pt;padding-left: 5pt;text-indent: 0pt;text-align: left;">Date of issue  ${created}</p>
      <p class="s1" style="padding-top: 2pt;padding-left: 5pt;text-indent: 0pt;text-align: left;">Date due   ${dueDate}</p>
      <p style="padding-top: 9pt;text-indent: 0pt;text-align: left;"><br></p>
      <!-- Biller details -->
      <h2 style="padding-top: 4pt;padding-left: 5pt;text-indent: 0pt;text-align: left;">${accountName}</h2>
      <h2 style="padding-top: 4pt;padding-left: 5pt;text-indent: 0pt;text-align: left;">${accountAddress}</h2>
      <p style="padding-top: 2pt;padding-left: 5pt;text-indent: 0pt;line-height: 159%;text-align: left;">${accountEmail}</p>
      <p style="padding-top: 2pt;padding-left: 5pt;text-indent: 0pt;line-height: 159%;text-align: left;"> AU ABN 42135199932 </p>
      <p style="padding-top: 9pt;text-indent: 0pt;text-align: left;"><br></p>
      <!-- Customer details -->
      <h2 style="padding-top: 4pt;padding-left: 5pt;text-indent: 0pt;text-align: left;">Bill to ${customerName}</h2>
      <p style="padding-top: 2pt;padding-left: 5pt;text-indent: 0pt;line-height: 124%;text-align: left;">${customerBusinessDetails}</p>
      <p style="padding-top: 2pt;padding-left: 5pt;text-indent: 0pt;line-height: 124%;text-align: left;">${customerAddressLine1} ${customerAddressLine2}</p>
      <p style="padding-left: 5pt;text-indent: 0pt;text-align: left;">${customerAddressCity} ${customerAddressState} ${customerAddressCountry} ${customerAddressPostCode}
      </p>
      <p style="padding-top: 2pt;padding-left: 5pt;text-indent: 0pt;line-height: 124%;text-align: left;"><a href="mailto:customerEmail" class="a" target="_blank"> </a>${customerEmail}</p>
      <p style="padding-top: 10pt;text-indent: 0pt;text-align: left;"><br></p>

    </body>
  </html>
  `;

	const individualItemRow = `
  <!-- Individual item rows must be replicated -->
  <tr style="height:33pt">
    <td style="width:276pt;border-top-style:solid;border-top-width:1pt">
      <p class="s4" style="padding-top: 4pt;text-indent: 0pt;text-align: left;">Advanced Licence - 1 Year</p>
    </td>
    <td style="width:48pt;border-top-style:solid;border-top-width:1pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB">
      <p style="text-indent: 0pt;text-align: left;"><br></p>
    </td>
    <td style="width:41pt;border-top-style:solid;border-top-width:1pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB">
      <p class="s4" style="padding-top: 4pt;padding-right: 15pt;text-indent: 0pt;text-align: right;">${
				invoiceData?.lines.data[0].quantity
			}</p>
    </td>
    <td style="width:67pt;border-top-style:solid;border-top-width:1pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB">
      <p class="s4" style="padding-top: 4pt;padding-right: 1pt;text-indent: 0pt;text-align: center;">$${_addDecimal(
				invoiceData?.lines.data[0].unit_amount_excluding_tax
			)}</p>
    </td>
    <td style="width:46pt;border-top-style:solid;border-top-width:1pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB">
      <p class="s4" style="padding-top: 4pt;padding-left: 2pt;padding-right: 4pt;text-indent: 0pt;text-align: center;">${_addDecimal(
				invoiceData?.lines.data[0].tax_amounts[0].amount
			)}</p>
    </td>
    <td style="width:74pt;border-top-style:solid;border-top-width:1pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB">
      <p class="s4" style="padding-top: 4pt;text-indent: 0pt;text-align: right;">$${amountDue}</p>
    </td>
  </tr>
  `;

	const discountRows = `
	  <body>
  <tbody>
      <table>
  <tr style="height:21pt">
  <td style="width:120pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB" colspan="2">
      <p class="s4" style="padding-top: 4pt;padding-left: 275pt;text-indent: 0pt;text-align: right;">Promo ${promoCode}</p>
    </td>
    <td style="width:120pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB" colspan="2">
      <p class="s4" style="padding-top: 4pt;text-indent: 0pt;text-align: right;">- $${discount}</p>
    </td>
  </tr>

  </tbody>
  </table>
  </body>
	`

	const totalsRows = `
  <body>
  <tbody>
      <table>
  <tr style="height:21pt">
  <td style="width:120pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB" colspan="2">
      <p class="s4" style="padding-top: 4pt;padding-left: 275pt;text-indent: 0pt;text-align: right;">Subtotal</p>
    </td>
    <td style="width:120pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB" colspan="2">
      <p class="s4" style="padding-top: 4pt;text-indent: 0pt;text-align: right;">$${subtotal}</p>
    </td>
  </tr>
  <tr style="height:21pt">
  <td style="width:120pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB" colspan="2">
      <p class="s4" style="padding-top: 4pt;padding-left: 275pt;text-indent: 0pt;text-align: right;">Total excluding tax</p>
    </td>
    <td style="width:120pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB" colspan="2">
      <p class="s4" style="padding-top: 4pt;text-indent: 0pt;text-align: right;">$${totalExcludingTax}</p>
    </td>
  </tr>
  <tr style="height:21pt">
  <td style="width:120pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB" colspan="2">
      <p class="s4" style="padding-top: 4pt;padding-left: 275pt;text-indent: 0pt;text-align: right;">${taxDescription}</p>
    </td>
    <td style="width:120pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB" colspan="2">
      <p class="s4" style="padding-top: 4pt;text-indent: 0pt;text-align: right;">$${tax}</p>
    </td>
  </tr>
  <tr style="height:21pt">
  <td style="width:120pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB" colspan="2">
      <p class="s4" style="padding-top: 4pt;padding-left: 275pt;text-indent: 0pt;text-align: right;">Total</p>
    </td>
    <td style="width:120pt;border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB" colspan="2">
      <p class="s4" style="padding-top: 4pt;text-indent: 0pt;text-align: right;">$${amountDue}</p>
    </td>
  </tr>
  <tr style="height:16pt">
    <td style="width:432pt;border-top-style:solid;border-top-width:1pt;border-top-color:#EBEBEB" colspan="4">
      <p class="s6" style="padding-top: 4pt;padding-left: 275pt;text-indent: 0pt;line-height: 10pt;text-align: left;">Amount due</p>
    </td>
    <td style="width:120pt;border-top-style:solid;border-top-width:1pt;border-top-color:#EBEBEB" colspan="2">
      <p class="s6" style="padding-top: 4pt;padding-left: 61pt;text-indent: 0pt;line-height: 10pt;text-align: left;">$${amountDue} ${currency}</p>
    </td>
  </tr>
  </tbody>
  </table>
  </body>
  `;

	const footer = `
  <p style="text-indent: 0pt;text-align: left;"><br></p>
  <p style="padding-left: 6pt;text-indent: 0pt;line-height: 1pt;text-align: left;"></p>
  <p style="padding-top: 5pt;text-indent: 0pt;text-align: left;"><br></p>
  <p class="s7" style="padding-left: 5pt;text-indent: 0pt;text-align: left;">${receiptNumber} · $${amountDue} ${currency} ${dueDate} </p>
  `;

	const htmlContent = `
  <html >
    <body >

      <table style="margin-left:6pt" cellspacing="0">
        <tbody>
          <tr style="height:22pt">
            <td style="width:276pt">
              <p class="s2" style="text-indent: 0pt;line-height: 16pt;text-align: left;">$${amountDue} USD due ${dueDate}</p>
            </td>
            <td style="width:276pt" colspan="5" rowspan="2">
              <p style="text-indent: 0pt;text-align: left;"><br></p>
            </td>
          </tr>
          <tr style="height:54pt">
            <td style="width:276pt">
              <p style="padding-top: 4pt;text-indent: 0pt;text-align: left;"><a href="${invoiceData?.hosted_invoice_url}" class="s3" target="_blank">Pay online</a></p>
              <p style="padding-top: 3pt;text-indent: 0pt;text-align: left;"><br></p>
              <p class="s4" style="text-indent: 0pt;text-align: left;">${invoiceData?.metadata?.notes ??''}</p>
            </td>
          </tr>

          <!-- Top row of the items  -->
          <tr style="height:29pt">
            <td style="width:276pt;border-bottom-style:solid;border-bottom-width:1pt">
              <p style="padding-top: 4pt;text-indent: 0pt;text-align: left;"><br></p>
              <p class="s5" style="text-indent: 0pt;text-align: left;">Description</p>
            </td>
            <td style="width:48pt;border-bottom-style:solid;border-bottom-width:1pt">
              <p style="text-indent: 0pt;text-align: left;"><br></p>
            </td>
            <td style="width:41pt;border-bottom-style:solid;border-bottom-width:1pt">
              <p style="padding-top: 4pt;text-indent: 0pt;text-align: left;"><br></p>
              <p class="s5" style="padding-right: 15pt;text-indent: 0pt;text-align: right;">Qty</p>
            </td>
            <td style="width:67pt;border-bottom-style:solid;border-bottom-width:1pt">
              <p style="padding-top: 3pt;text-indent: 0pt;text-align: left;"><br></p>
              <p class="s5" style="padding-left: 1pt;padding-right: 1pt;text-indent: 0pt;text-align: center;">Unit price</p>
            </td>
            <td style="width:46pt;border-bottom-style:solid;border-bottom-width:1pt">
              <p style="padding-top: 4pt;text-indent: 0pt;text-align: left;"><br></p>
              <p class="s5" style="padding-left: 4pt;padding-right: 1pt;text-indent: 0pt;text-align: center;">Tax</p>
            </td>
            <td style="width:74pt;border-bottom-style:solid;border-bottom-width:1pt">
              <p style="padding-top: 3pt;text-indent: 0pt;text-align: left;"><br></p>
              <p class="s5" style="text-indent: 0pt;text-align: right;">Amount</p>
            </td>
          </tr>

        </tbody>
      </table>
    </body>
  </html>
  `;

	function _buildLineItem(item: IStripeLinesDataObj | undefined) {
		return `
    <body>
    <table style="margin-left:6pt" cellspacing="0">
    <tbody>
    <tr style="height:21pt">
    <td style="width:276pt;border-top-style:solid;border-top-width:1pt;border-top-color:#EBEBEB;
		border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB">
      <p class="s4" style="padding-top: 4pt;text-indent: 0pt;text-align: left;">${
				item?.description
			}</p>
    </td>
    <td style="width:48pt;border-top-style:solid;border-top-width:1pt;border-top-color:#EBEBEB;
		border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB">
      <p style="text-indent: 0pt;text-align: left;"><br></p>
    </td>
    <td style="width:41pt;border-top-style:solid;border-top-width:1pt;border-top-color:#EBEBEB;
		border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB">"
      <p class="s4" style="padding-top: 4pt;padding-right: 15pt;text-indent: 0pt;text-align: right;">${
				item?.quantity
			}</p>
    </td>
    <td style="width:67pt;border-top-style:solid;border-top-width:1pt;border-top-color:#EBEBEB;
		border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB">
      <p class="s4" style="padding-top: 4pt;padding-right: 1pt;text-indent: 0pt;text-align: center;">$${_addDecimal(
				item?.unit_amount_excluding_tax
			)}</p>
    </td>
    <td style="width:46pt;border-top-style:solid;border-top-width:1pt;border-top-color:#EBEBEB;
		border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB">
      <p class="s4" style="padding-top: 4pt;padding-left: 2pt;padding-right: 4pt;text-indent: 0pt;text-align: center;">${_addDecimal(
				item?.tax_amounts[0].amount
			)}</p>
    </td>
    <td style="width:74pt;border-top-style:solid;border-top-width:1pt;border-top-color:#EBEBEB;
		border-bottom-style:solid;border-bottom-width:1pt;border-bottom-color:#EBEBEB">
      <p class="s4" style="padding-top: 4pt;text-indent: 0pt;text-align: right;">$${_addDecimal(item?.amount)}</p>
    </td>
    </tr>
    </tbody>

    </table>
    </body>
    `;
	}

	// Create Document Component
	const MyDocument = () => {
		// Generate line items
		const lines = [];
		if (invoiceData != null) {
			for (let i = 0; i < invoiceData?.lines.data.length; i++) {
				lines.push(_buildLineItem(invoiceData?.lines.data[i]));
			}
		}

		// Combine invoice sections
		let all = billerAndCustomerDetails + htmlContent;

		// add line items to invoice
		for (let i = 0; i < lines.length; i++) {
			all = all.concat(lines[i]);
		}

		// Add discount if one was applied
		if(promoCode){
			all = all.concat(discountRows);
		}

		// Add final invoice sections
		all = all.concat(totalsRows, footer);

		return (
			<Document>
				<Page size="A4" orientation="landscape">
					<Html>{all}</Html>
				</Page>
			</Document>
		);
	};

	const App = () => (
		<PDFViewer>
			<MyDocument />
		</PDFViewer>
	);

	return (
		<div className="">
			<PDFViewer width="1000px" height="1000px">
				<MyDocument />
			</PDFViewer>
		</div>
	);
};

export default UpdatedInvoiceDialog;
