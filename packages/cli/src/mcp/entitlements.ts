/**
 * Entitlement probe, shared by `truo mcp serve` (stdio) and the remote server.
 */
import type { TruoClient } from "../../../sdk/src/index.ts";
import { TOOLSETS } from "../generated/toolsets.ts";

/**
 * Which families does this account actually have? A family the account lacks is a tool
 * the model never sees. If the probe fails we expose everything rather than nothing:
 * visibility is not authorization — every real call still authenticates.
 */
export async function probeEntitlements(client: TruoClient): Promise<string[] | null> {
  try {
    const res = await client.request<{ data?: { family?: string }[] }>("services.list", {
      queryKeys: ["limit"],
      params: { limit: 100 },
    });
    const families = new Set<string>();
    for (const svc of res.data?.data ?? []) {
      if (svc.family && svc.family in TOOLSETS) families.add(svc.family);
    }
    // DNS zones exist independently of "a DNS service" on some accounts; if the
    // account has any zone, the tool earns its place.
    if (!families.has("dns")) {
      try {
        const zones = await client.request<{ data?: unknown[] }>("dns.zones.list", {
          queryKeys: ["limit"],
          params: { limit: 1 },
        });
        if ((zones.data?.data ?? []).length > 0) families.add("dns");
      } catch {
        // No zones or no permission: the probe already did its best.
      }
    }
    return [...families];
  } catch {
    return null;
  }
}
