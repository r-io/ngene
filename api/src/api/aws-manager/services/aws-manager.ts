/**
 * AwsManager service
 */

import { ECS } from '@aws-sdk/client-ecs';

const ecs = new ECS({
  region: process.env.AWS_REGION
});


export default () => ({
  async getServiceCount() {
    const strapiCount = (await ecs.listTasks({
      cluster: process.env.ECS_CLUSTER_NAME,
    })).taskArns.length;

    const scriptCount = (await ecs.listTasks({
      cluster: process.env.ECS_SCRIPTS_CLUSTER_NAME,
    })).taskArns.length;

    return {
      strapiCount,
      scriptCount,
    };
  },

  async updateServiceCount() {
    const countActivity = await strapi
      .service('api::experiment.experiment')
      .getActivityCount();

    const countClient = await strapi
      .service('api::heartbeat.heartbeat')
      .getTotalActiveUsers();

    const desiredCount =
      countClient > countActivity / 3
        ? countClient + 1
        : Math.ceil(countActivity / 3) + 1;

    const strapiParams = {
      cluster: process.env.ECS_CLUSTER_NAME,
      service: process.env.ECS_SERVICE_NAME,
      desiredCount: desiredCount,
    };
    const scriptParams = {
      cluster: process.env.ECS_SCRIPTS_CLUSTER_NAME,
      service: process.env.ECS_SCRIPTS_SERVICE_NAME,
      desiredCount: desiredCount,
    };

    ecs.updateService(strapiParams, (err) => {
      if (err) {
        strapi.log.error('Error updating Strapi service:', err);
      } else {
        strapi.log.info(
          `Strapi service updated successfully: ${desiredCount}`
        );
      }
    });
    ecs.updateService(scriptParams, (err) => {
      if (err) {
        strapi.log.error('Error updating Script service:', err);
      } else {
        strapi.log.info(
          `Script service updated successfully: ${desiredCount}`
        );
      }
    });
  },
});
