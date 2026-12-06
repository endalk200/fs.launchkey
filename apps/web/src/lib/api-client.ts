import { AccountRpcs, RPC_PATH } from "@launchkey/api";
import { Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { AtomRpc } from "effect/reactivity";
import { RpcClient, RpcSerialization } from "effect/rpc";

/** Typed RPC client with Atom-backed queries and mutations. Browser only. */
export class ApiClient extends AtomRpc.Service<ApiClient>()("@launchkey/web/ApiClient", {
  group: AccountRpcs,
  protocol: RpcClient.layerProtocolHttp({ url: RPC_PATH }).pipe(
    Layer.provide([FetchHttpClient.layer, RpcSerialization.layerNdjson]),
  ),
}) {}
