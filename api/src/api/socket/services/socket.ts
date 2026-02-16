/**
 * socket service
 */

import { Server } from "socket.io";

const runAsScheduler = process.env.IS_SCHEDULER === "true";

/**
 * Manually created interface that was built
 * around https://github.com/strapi-community/strapi-plugin-io/blob/1.1.4/server/structures/IO.js
 */
interface IO {
  /**
	 *  Returns the server socket
	 */
  socket: Server;

  /**
	 * Emits an event to all roles that have permission to access the specified model.
	 *
	 * @param {string} model The model uid
	 * @param {object} entity The entity record data
	 */
  emit(model: string, entity: unknown): Promise<void>;
  
  /**
	 * Emits an event with no additional validation
	 *
	 * @param {string} event The event to emit
	 * @param {any} data The data to emit
	 * @param {object} options Additional emit options
	 * @param {string} options.room The room to emit to
	 */
  raw(event: string, data: unknown, options: {room:string}): void;
}

export default () => ({
  socketEmit(event: string, data:unknown, options: {room: string}): void {
    if (!runAsScheduler){
      // @ts-ignore
      const io = strapi.$io as IO;
      io.raw(event, data, options);
    }
  }
});
