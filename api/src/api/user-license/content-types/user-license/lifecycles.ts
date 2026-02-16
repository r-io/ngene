const SetLicenseStatus = async (data) => {
	// If an afterCreate is what called this function then we need to 
	// use the result to fetch the id for the user-license
	const {params} = data;

const expiry_date = params.data.expiry_date;
const id = params.data.id;

	if( id === null || id === undefined ) return;


	if (expiry_date) {
		const today = new Date(); // Get today's date
		const expiry = new Date(expiry_date); // Convert expiry_date to a Date object

		const entryBeingUpdated = await strapi.entityService.findOne('api::user-license.user-license',
			id,
			{
			select: ['member'],
			populate: {
				//@ts-ignore
				member: true,
			},
		});

		// Params.data.memeber.connect -> assume memeber == true
		// Params.data.memeber.disconnect -> assume memeber == false ignore as we check prior value

		let hasMember = null;
		if(params.data.member.connect[0]){
			strapi.log.debug('has a member');
			hasMember = params.data.member.connect[0];
		}else{
			hasMember = entryBeingUpdated.member;
		}

		if(hasMember===null || hasMember.id === params.data.member.disconnect[0]?.id){
			strapi.log.debug('setting to unassigned');

			strapi.log.debug('disconnected2');
			strapi.log.debug(JSON.stringify(params.data.member.disconnect[0]));
			strapi.log.debug(JSON.stringify(hasMember));

			await strapi.db.query('api::user-license.user-license').update(
				{
					where:{
						id:id,
					},
					data: {
						status: 'unassigned',
					},
			});

			return;
		}

		if(hasMember && expiry> today ){
			if(hasMember.id === params.data.member.disconnect[0]?.id){

			}else{
			strapi.log.debug('setting to active');

			await strapi.db.query('api::user-license.user-license').update(
				{
					where:{
						id:id,
					},
					data: {
						status: 'active',
					},
			});
			}
		}


		// Compare the expiry date with today
		if (hasMember && expiry <= today) {
			strapi.log.debug('setting to expired');
			await strapi.db.query('api::user-license.user-license').update(
				{
					where:{
						id:id,
					},
					data: {
						status: 'expired',
					},
			});
		}

	}
}
	

export default {
	async beforeUpdate(event) {

		try {
			SetLicenseStatus(event);
		} catch (error) {
			//@ts-ignore
			strapi.log.error(error);
		}
	},

	async afterCreate(event) {
		try {
			await strapi.db.query('api::user-license.user-license').update(
				{
					where:{
						id:event.result.id,
					},
					data: {
						status: 'unassigned',
					},
			});
		
			
		} catch (error) {
			//@ts-ignore
			strapi.log.error(error);
		}
	},

};
