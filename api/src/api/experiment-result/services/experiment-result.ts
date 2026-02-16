/**
 * experiment-result service
 */

import { S3 } from '@aws-sdk/client-s3';
import { factories } from '@strapi/strapi';
import axios from 'axios';

import { PropertyResult } from '../../../../types';

const s3 = new S3({
	region: process.env.AWS_REGION,
});

export default factories.createCoreService(
	'api::experiment-result.experiment-result'
);

module.exports = factories.createCoreService(
	'api::experiment-result.experiment-result',
	() => ({
		async loadProperties(propertyResults: PropertyResult[]) {
			for (const result of propertyResults) {
				if (!result.Data) {
					const response = await axios.get(result.Url);
					result.Data = response.data.Data;
				}
			}
		},

		async getProperty(propertyResult: PropertyResult) {
			const response = await axios.get(propertyResult.Url);
			return response.data;
		},

		async resultRedaction(propertyResults: PropertyResult[]) {
			propertyResults.forEach((pr) => {
				if (pr.Data && pr.Name === 'Choice Tasks') {
					for (let i = 1; i < pr.Data.length; i += 2) {
						Object.keys(pr.Data[i]).forEach(
							(key) =>
								(pr.Data[i][key] = '⚠ Redacted under the current license')
						);
					}
				}
			});
		},

		async preparePropertyResultParent(index, name) {
			return {
				Id: index,
				Url: null,
				Data: null,
				Name: name,
				Order: index,
				ParentId: -1,
				PropertyId: `Design|${name}`,
				IsDefaultProperty: false,
			};
		},

		async preparePropertyResultChild(index, data, experimentId) {
			const pr = {
				Id: index,
				Url: null,
				Data: data,
				Name: 'Choice Tasks',
				Order: index,
				ParentId: index - 1,
				PropertyId: 'Choice Tasks',
				IsDefaultProperty: true,
			};

			// generate random id
			let randomId = '';
			const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
			const charactersLength = characters.length;
			let counter = 0;
			while (counter < 10) {
				randomId += characters.charAt(
					Math.floor(Math.random() * charactersLength)
				);
				counter++;
			}

			// upload to s3
			const key = `${experimentId}/${experimentId}_Choice_Tasks_${index}_${randomId}.json`;
			await s3.putObject({
				Bucket: process.env.AWS_BUCKET,
				Key: key,
				Body: Buffer.from(JSON.stringify(pr)),
				ContentType: 'application/json',
				ContentEncoding: 'base64',
				ACL: 'public-read',
			});

			const url = `https://${process.env.AWS_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

			return {
				Id: index,
				Url: url,
				Data: null,
				Name: 'Choice Tasks',
				Order: index,
				ParentId: index - 1,
				PropertyId: 'Choice Tasks',
				IsDefaultProperty: true,
			};
		},
	})
);
