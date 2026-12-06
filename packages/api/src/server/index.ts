import { Layer } from "effect";
import { RpcSerialization, RpcServer } from "effect/rpc";

import { AccountRpcs } from "../account";
import { RPC_PATH } from "../index";
import { AccountHandlers } from "./account-handlers";
import { AuthMiddlewareLive } from "./auth-middleware";
import { UserRepository } from "./user-repository";

export { UserRepository } from "./user-repository";

/**
 * Registers the RPC server on an `HttpRouter` at `RPC_PATH`.
 * Requires `Auth` and `Database`.
 */
export const RpcRoutes = RpcServer.layerHttp({
  group: AccountRpcs,
  path: RPC_PATH,
  protocol: "http",
}).pipe(
  Layer.provide([AccountHandlers, AuthMiddlewareLive, RpcSerialization.layerNdjson]),
  Layer.provide(UserRepository.layer),
);
