import { RpcRoutes } from "@launchkey/api/server";
import { Auth } from "@launchkey/auth";
import { Database } from "@launchkey/db";
import { Layer, ManagedRuntime } from "effect";
import { HttpRouter } from "effect/http";

const ServerLayer = Layer.mergeAll(Auth.layer, Database.layer);

/**
 * One runtime per server process. Server routes and server functions run
 * their Effects here, so the database pools are created once and shared.
 */
export const serverRuntime = ManagedRuntime.make(ServerLayer);

// Shares `serverRuntime`'s memo map, so the RPC server reuses its Auth and
// Database instead of building a second set.
export const rpcHandler = HttpRouter.toWebHandler(RpcRoutes.pipe(Layer.provide(ServerLayer)), {
  memoMap: serverRuntime.memoMap,
  disableLogger: true,
});

if (import.meta.hot) {
  import.meta.hot.dispose(async () => {
    await rpcHandler.dispose();
    await serverRuntime.dispose();
  });
}
