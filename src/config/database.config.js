import { env } from "./env.config.js";

export const databaseConfig = {
  uri: env.MONGO_URI,
};
