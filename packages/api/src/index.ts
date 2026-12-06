export { AccountRpcs, Profile, ProfileNotFound } from "./account";
export { AuthMiddleware, CurrentUser, UserId } from "./current-user";
export { InternalServerError, Unauthorized } from "./errors";

/** Path the RPC server is mounted on, relative to the app origin. */
export const RPC_PATH = "/api/rpc";
