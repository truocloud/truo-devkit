// ─────────────────────────────────────────────────────────────────────────────
// GENERATED FILE — do not edit by hand.
//
// It comes from packages/openapi/openapi/v1.json via packages/codegen.
// To change it: change the handler in the API (the Zod schemas are the source
// of truth), regenerate the spec there, 'bun run sync:spec' here, then 'bun run gen'.
// ─────────────────────────────────────────────────────────────────────────────

/** Contract types for `api.truo.cloud/v1` (OpenAPI 1.17.0). */

export type Capabilities = {
  object: "capabilities";
  api_version: string;
  brand: string;
  resources: string[];
  scopes: string[];
  /** These scopes exist only for sessions. No API key can hold them, not even under `*`. */
  scopes_never_grantable_to_keys: string[];
  limits: {
    max_page_size: number;
    default_page_size: number;
    rate_limits: Record<string, {
      per_key: number;
      per_account: number;
    }>;
  };
  features: Record<string, boolean>;
};

export type Error = {
  error: {
    /** The broad class of the error. */
    type: "authentication_error" | "authorization_error" | "invalid_request_error" | "rate_limit_error" | "api_error";
    /** The error's specific, stable identity. Never renamed. */
    code: string;
    /** A prose explanation, safe to display. */
    message: string;
    /** The field that failed, in dot notation. */
    param: string | null;
    request_id: string;
    required_scope?: string;
    retry_after?: number;
    /** Per-field detail when `code` is `validation_failed`. */
    errors?: ({
      param: string;
      message: string;
    })[];
  };
};

export type Account = {
  object: "account";
  id: string;
  name: string | null;
  company: string | null;
  email: string | null;
  country: string | null;
  status: string | null;
  /** Credit balance, in the account's currency. */
  credit: number | null;
  credential: {
    object: "credential";
    id: string | null;
    type: "api_key" | "session";
    scopes: string[];
    /** Empty = the credential reaches every service in the account. */
    service_allowlist: string[];
    /** true when the user who owns the credential is the account owner. */
    is_owner: boolean;
    rate_limit_tier: string | null;
  };
};

export type ApiKey = {
  object: "api_key";
  id: string;
  name: string | null;
  token_prefix: string | null;
  token_last4: string | null;
  scopes: string[];
  /** Empty = the key reaches every service in the account. */
  service_allowlist: string[];
  rate_limit_tier: string | null;
  last_used_at: string | null;
  expires_at: string | null;
  created_at: string | null;
  revoked_at: string | null;
};

export type ApiKeyList = {
  object: "list";
  data: ApiKey[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type ApiKeyCreated = ApiKey & {
  /**
   * The plaintext token. **Shown only once**: it is never stored, only its SHA-256 hash. If it is lost, create a new key.
   */
  token: string;
};

export type ApiKeyCreate = {
  name: string;
  /**
   * Concrete scopes. `*` is not accepted: enumerate what the key needs. `apikeys:*` and `users:*` are not grantable.
   */
  scopes: string[];
  /** Restricts the key to these services. Omitted or empty = the whole account. */
  service_allowlist?: string[];
  /** Expiration in ISO 8601. Without it, the key never expires. */
  expires_at?: string;
};

export type ApiKeyUpdate = {
  name?: string;
  /** Can only be **narrowed**. Widening returns 403. */
  scopes?: string[];
  /** Can only be narrowed: an unrestricted key can gain a restriction, never lose one. */
  service_allowlist?: string[];
};

export type Service = {
  object: "service";
  id: string;
  /**
   * The service's family. It determines which resource manages it. `other` is a real product in the account that has no dedicated resource in v1 yet.
   */
  family: "vps" | "dns" | "dbaas" | "caas" | "lb" | "objectstorage" | "mailgateway" | "images" | "serverless" | "wordpress" | "other";
  status: "active" | "pending" | "suspended" | "terminated" | "cancelled" | "fraud" | "unknown";
  /** The product's name in the catalog. */
  name: string | null;
  /** The service's label: domain, hostname, or an identifier the customer set. */
  label: string | null;
  primary_ip: string | null;
  billing_cycle: string | null;
  next_due_date: string | null;
  created_at: string | null;
  /**
   * This service's actual capabilities. Requesting an operation whose capability is `false` returns 400 `unsupported_for_product`.
   */
  capabilities: Record<string, boolean>;
};

export type ServiceList = {
  object: "list";
  data: Service[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type Operation = {
  object: "operation";
  id: string;
  type: string;
  status: "pending" | "running" | "succeeded" | "failed";
  progress: number | null;
  /** The resource the operation runs against. */
  resource: {
    object: string;
    id: string;
  } | null;
  /** The result payload. Its shape depends on `type`. */
  result?: unknown;
  /** Failure detail when `status` is `failed`. */
  error?: unknown;
  /**
   * true when the backend could not be reached and this is the last known state. Retry: the operation was not lost.
   */
  stale?: boolean;
  created_at: string | null;
  completed_at: string | null;
};

export type OperationList = {
  object: "list";
  data: Operation[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type AuditLog = {
  object: "audit_log";
  id: string;
  request_id: string;
  method: string;
  /** The route template, not the concrete path. Aggregatable by definition. */
  route: string;
  path: string;
  status: number;
  error_code: string | null;
  scope_required: string | null;
  credential_id: string | null;
  /** `api`, `cli`, or `mcp`. */
  via: string | null;
  ip: string | null;
  duration_ms: number | null;
  created_at: string | null;
};

export type AuditLogList = {
  object: "list";
  data: AuditLog[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type Vps = {
  object: "vps";
  id: string;
  status: "active" | "pending" | "suspended" | "terminated" | "cancelled" | "fraud" | "unknown";
  hostname: string | null;
  /** `qemu` = full virtualization (KVM). `lxc` = container. */
  type: "qemu" | "lxc";
  /** The physical node. Informational: it changes if we migrate the VM and is not addressable. */
  node: string | null;
  vmid: number | null;
  primary_ip: string | null;
  /**
   * The machine's actual state. Distinct from `status`, which is the **contract** state in billing: an `active` VPS can be `stopped` because the customer powered it off.
   */
  state: "running" | "stopped" | "paused" | "unknown";
  uptime_seconds: number | null;
  cpu: ({
    cores: number | null;
    usage_percent: number | null;
  }) | null;
  memory: ({
    used_bytes: number | null;
    total_bytes: number | null;
  }) | null;
  disk: ({
    used_bytes: number | null;
    total_bytes: number | null;
  }) | null;
  /** A reinstall is in progress. Power operations fail while it lasts. */
  reinstalling: boolean;
  /**
   * Which `/v1` endpoints respond for THIS VPS. A capability set to `false` returns `400 unsupported_for_product`; it is not a transient error and retrying does not help.
   */
  capabilities: Record<string, boolean>;
};

export type VpsList = {
  object: "list";
  data: Vps[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type VpsConfig = {
  object: "vps_config";
  vmid: number | null;
  node: string | null;
  /** `qemu` = full virtualization (KVM). `lxc` = container. */
  type: "qemu" | "lxc";
  cores: number | null;
  memory_mb: number | null;
  /** The storage descriptor exactly as the hypervisor reports it. */
  boot_disk: string | null;
  os_type: string | null;
  hostname: string | null;
};

export type VpsMetricPoint = {
  time: string;
  cpu_percent: number | null;
  memory_bytes: number | null;
  disk_read_bytes: number | null;
  disk_write_bytes: number | null;
  net_in_bytes: number | null;
  net_out_bytes: number | null;
};

export type VpsMetrics = {
  object: "vps_metrics";
  timeframe: "hour" | "day" | "week" | "month" | "year";
  data: VpsMetricPoint[];
};

export type VpsIp = {
  object: "vps_ip";
  version: 4 | 6;
  address: string | null;
  netmask: string | null;
  gateway: string | null;
  prefix: string | null;
};

export type VpsIpList = {
  object: "list";
  data: VpsIp[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type VpsTemplate = {
  object: "vps_template";
  /** Pass it as `template` in the reinstall. */
  id: string;
  name: string;
  /** `qemu` = full virtualization (KVM). `lxc` = container. */
  type: "qemu" | "lxc";
  storage: string | null;
};

export type VpsTemplateList = {
  object: "list";
  data: VpsTemplate[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type ConsoleTicket = {
  object: "console_ticket";
  type: "vnc" | "spice";
  /** noVNC: open it in the browser. */
  url: string | null;
  /**
   * SPICE: the `.vv` contents for `remote-viewer`. **It is a credential**: it grants full access to the operating system. Do not log it or store it.
   */
  file: string | null;
  filename: string | null;
};

export type VpsBackup = {
  object: "vps_backup";
  id: string;
  size_bytes: number | null;
  format: string | null;
  storage: string | null;
  created_at: string | null;
};

export type VpsBackupList = {
  object: "list";
  data: VpsBackup[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type DnsZone = {
  object: "dns_zone";
  id: string;
  /**
   * The DNS service backing the zone, for billing and support. `null` when the zone belongs to a domain registered in the account with DNS management (see `domain`).
   */
  service: string | null;
  /**
   * The registered domain backing the zone when there is no DNS service behind it (DNS management enabled from the domain). `null` when `service` is set.
   */
  domain: string | null;
  status: "active" | "pending" | "suspended" | "terminated" | "cancelled" | "fraud" | "unknown";
  record_count: number | null;
  serial: string | null;
};

export type DnsZoneList = {
  object: "list";
  data: DnsZone[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type DnsZoneExport = {
  object: "dns_zone_export";
  zone: string;
  format: "bind";
  content: string;
};

export type DnsRecord = {
  object: "dns_record";
  id: string;
  /** FQDN without the trailing dot. */
  name: string;
  /** The `SOA` and the delegation `NS` are managed by the platform and cannot be edited. */
  type: "A" | "AAAA" | "CNAME" | "MX" | "TXT" | "NS" | "SRV" | "CAA" | "PTR";
  ttl: number;
  /**
   * All the RRset's values. For `MX` they include the priority (`10 mail.example.com`); for `SRV`, priority, weight, and port.
   */
  values: string[];
};

export type DnsRecordList = {
  object: "list";
  data: DnsRecord[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type Dbaas = {
  object: "dbaas";
  id: string;
  status: "active" | "pending" | "suspended" | "terminated" | "cancelled" | "fraud" | "unknown";
  /**
   * The engine's actual state. Distinct from `status`, which is the **contract** state in billing: an `active` service can be `provisioning` for its first few minutes.
   */
  state: "running" | "stopped" | "provisioning" | "error" | "unknown";
  /** The engine: `mysql`, `postgresql`, `mongodb`, `valkey` (or the historical `redis`). */
  engine: string | null;
  engine_version: string | null;
  host: string | null;
  port: number | null;
  /** The physical node. Informational and not addressable; `null` on the shared tier. */
  node: string | null;
  /** Region code: `us-east` (Virginia, US) or `ca-east` (Montreal, Canada). `null` while unknown. */
  region: string | null;
  plan: ({
    cpu_cores: number | null;
    ram_mb: number | null;
    storage_gb: number | null;
  }) | null;
  created_at: string | null;
  /**
   * Which `/v1` endpoints respond for THIS service. A capability set to `false` returns `400 unsupported_for_product`: it is not transient and retrying does not help. An **absent** key is different from `false` — it means it was not queried (see the listing).
   */
  capabilities: Record<string, boolean>;
};

export type DbaasList = {
  object: "list";
  data: Dbaas[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type DbaasConnection = {
  object: "dbaas_connection";
  /** The engine: `mysql`, `postgresql`, `mongodb`, `valkey` (or the historical `redis`). */
  engine: string | null;
  host: string | null;
  port: number | null;
  /** The default database. `null` on services where the admin picks one on connect. */
  database: string | null;
  /** The engine's admin user. */
  username: string | null;
  /** The TLS mode in the engine's vocabulary (`verify-ca`, `VERIFY_CA`, `rediss`). */
  sslmode: string | null;
  /**
   * The service CA's PEM, for `sslrootcert`/`--ssl-ca`. It is **public**: it verifies the server, it does not grant access.
   */
  ca_cert: string | null;
};

export type DbaasCredential = {
  object: "dbaas_credential";
  username: string | null;
  /**
   * The admin password, in plaintext. **It is full access to the data**: do not log it, do not store it in a shared configuration file, and do not pass it on the command line. No URI is returned: a URI with the credential inside ends up in shell history and in the logs of whatever process receives it.
   */
  password: string | null;
  host: string | null;
  port: number | null;
  database: string | null;
};

/**
 * Which fields are populated depends on the service's backend: some measure the **container** (CPU, memory, disk) and others the **engine** (connections, size, uptime). A `null` means "not measured here", not zero.
 */
export type DbaasStats = {
  object: "dbaas_stats";
  cpu_percent: number | null;
  memory_used_bytes: number | null;
  memory_total_bytes: number | null;
  disk_used_bytes: number | null;
  disk_total_bytes: number | null;
  connections: number | null;
  max_connections: number | null;
  uptime_seconds: number | null;
  database_count: number | null;
  total_size_bytes: number | null;
};

export type DbaasLogs = {
  object: "dbaas_logs";
  /** Oldest to newest, as the engine returns them. */
  lines: string[];
};

export type DbaasDatabase = {
  object: "dbaas_database";
  id: string;
  name: string;
  owner: string | null;
  size_bytes: number | null;
  /** Tables (or collections in MongoDB). `null` when the engine does not report it. */
  table_count: number | null;
};

export type DbaasDatabaseList = {
  object: "list";
  data: DbaasDatabase[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type DbaasUser = {
  object: "dbaas_user";
  id: string;
  username: string;
  /** MySQL only: where the user can connect from. `%` means any origin. */
  host: string | null;
  can_login: boolean | null;
  can_create_db: boolean | null;
};

export type DbaasUserList = {
  object: "list";
  data: DbaasUser[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type DbaasBackup = {
  object: "dbaas_backup";
  id: string;
  /** `full`, `diff`, `incr`, `manual`… */
  type: string | null;
  size_bytes: number | null;
  /** `local`, `s3`, or `both`. */
  location: string | null;
  created_at: string | null;
};

export type DbaasBackupList = {
  object: "list";
  data: DbaasBackup[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

/** `enterprise` only, and only in `GET /v1/caas/{id}`. `null` otherwise. */
export type CaasCluster = ({
  /** The cluster hostname. Point your domains at it with a CNAME. */
  name: string | null;
  /** Whether the control plane has quorum. `null` until the first health check (under a minute). */
  quorum: boolean | null;
  /** Empty until the first health check. */
  nodes: ({
    /** Node position, 0 to 2. */
    index: number;
    healthy: boolean;
    /** Whether the cluster hostname currently sends traffic to this node. */
    in_rotation: boolean;
  })[];
  checked_at: string | null;
}) | null;

export type Caas = {
  object: "caas";
  id: string;
  status: "active" | "pending" | "suspended" | "terminated" | "cancelled" | "fraud" | "unknown";
  /**
   * `discovery`: one machine, apps deployed from a repository or an image (`/v1/caas/{id}/apps`). `enterprise`: a three-node cluster that deploys docker-compose stacks (`/v1/caas/{id}/stacks`) and keeps serving when a node goes down. The two expose different endpoints; `capabilities` lists the ones that respond for this service.
   */
  topology: "discovery" | "enterprise";
  /** The service's identifier. */
  label: string | null;
  /** `null` on `enterprise`: traffic enters through the cluster hostname, not one IP. */
  primary_ip: string | null;
  /**
   * Provisioning progress. Distinct from `status`, which is the **contract** state in billing: a service that is `active` in billing can still be `provisioning` here. Until it is `active`, the app endpoints return `400 unsupported_for_product`.
   */
  provisioning_state: "draft" | "provisioning" | "active" | "suspended" | "terminated" | "error" | "unknown";
  /**
   * The machine running the service. `null` in the listing and also when it does not exist yet — a freshly purchased service has no machine until provisioning finishes. Always `null` on `enterprise`: see `cluster`.
   */
  machine: ({
    state: "running" | "stopped" | "unknown";
    uptime_seconds: number | null;
  }) | null;
  cluster: CaasCluster;
  /**
   * Which `/v1` endpoints respond for THIS service. A capability set to `false` returns `400 unsupported_for_product`; it is not a transient error and retrying does not help.
   */
  capabilities: Record<string, boolean>;
};

export type CaasList = {
  object: "list";
  data: Caas[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

/**
 * The code source. It comes back `null` in the listing —the backend does not include it there— and also when the app was created without a configured source. Use `GET /v1/caas/{id}/apps/{app_id}`.
 */
export type CaasAppSource = ({
  /** `other` = the source was configured outside this API and cannot be represented here. */
  type: "git" | "docker_image" | "other";
  /** The repository URL, or the image reference (`nginx:1.27`). */
  ref: string | null;
  branch: string | null;
}) | null;

export type CaasApp = {
  object: "caas_app";
  id: string;
  name: string;
  /**
   * The outcome of the **latest deployment**. It is not a health check: a `deployed` does not guarantee the process is still alive right now. `idle` = never deployed since creation.
   */
  status: "idle" | "deploying" | "deployed" | "error" | "unknown";
  source: CaasAppSource;
};

export type CaasAppList = {
  object: "list";
  data: CaasApp[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasDeployment = {
  object: "caas_deployment";
  id: string;
  status: "running" | "succeeded" | "failed" | "unknown";
  created_at: string | null;
};

export type CaasDeploymentList = {
  object: "list";
  data: CaasDeployment[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasLogs = {
  object: "caas_logs";
  app: string;
  /** Output exactly as the app emits it, with line breaks. It can come back empty. */
  content: string;
};

export type CaasEnvVar = {
  object: "caas_env_var";
  key: string;
};

export type CaasEnvVarList = {
  object: "list";
  data: CaasEnvVar[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasDomain = {
  object: "caas_domain";
  host: string;
  https: boolean;
  /**
   * Which issuer is configured, **not** whether the certificate was already issued: issuance is asynchronous, with no state or id to query. It comes back `null` in the creation response, because at that point there is no certificate yet. The only real check that the domain is serving is an HTTPS request to the host.
   */
  certificate_type: "none" | "letsencrypt" | "custom" | "unknown";
};

export type CaasDomainList = {
  object: "list";
  data: CaasDomain[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasDatabase = {
  object: "caas_database";
  id: string;
  engine: string;
  name: string;
  /**
   * The outcome of the **latest deployment**. It is not a health check: a `deployed` does not guarantee the process is still alive right now. `idle` = never deployed since creation.
   */
  status: "idle" | "deploying" | "deployed" | "error" | "unknown";
};

export type CaasDatabaseList = {
  object: "list";
  data: CaasDatabase[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasStackService = {
  /** As in the compose file. */
  name: string;
  image: string;
  mode: "replicated" | "global" | "unknown";
  replicas: {
    running: number;
    desired: number;
  };
  /**
   * The last rolling update, if there was one (`updating`, `completed`, `rollback_completed`…). A `rollback_completed` here means the cluster reverted a version whose healthcheck failed.
   */
  update: {
    state: string;
    message: string;
  } | null;
};

export type CaasStack = {
  object: "caas_stack";
  name: string;
  version: number;
  /**
   * The outcome of the stack's **latest version**. `failed` means that version was rejected; the previous `deployed` one keeps running (see `deployed_version`).
   */
  status: "deployed" | "failed" | "removed" | "unknown";
  /** What created the version. `restore` = the platform redeployed it after rebuilding the cluster. */
  origin: "deploy" | "rollback" | "scale" | "webhook" | "remove" | "restore" | "unknown";
  error: string | null;
  updated_at: string | null;
  /**
   * What is running now, read from the cluster. `null` when the cluster did not answer: the rest of the resource is still accurate.
   */
  services: CaasStackService[] | null;
};

export type CaasStackList = {
  object: "list";
  data: CaasStack[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasStackVersion = {
  object: "caas_stack_version";
  version: number;
  /**
   * The outcome of the stack's **latest version**. `failed` means that version was rejected; the previous `deployed` one keeps running (see `deployed_version`).
   */
  status: "deployed" | "failed" | "removed" | "unknown";
  /** What created the version. `restore` = the platform redeployed it after rebuilding the cluster. */
  origin: "deploy" | "rollback" | "scale" | "webhook" | "remove" | "restore" | "unknown";
  error: string | null;
  created_at: string | null;
};

export type CaasStackTask = {
  service: string;
  desired_state: string;
  current_state: string;
  error: string;
};

export type CaasStackDetail = CaasStack & {
  /** The version running now. `null` if none ever deployed successfully, or the stack was removed. */
  deployed_version: number | null;
  /** The compose file of `deployed_version`, exactly as it was sent. */
  source: string | null;
  /** Newest first. The last 20 are kept. */
  versions: CaasStackVersion[];
  /**
   * Tasks that are not running, with their error. Empty when everything is healthy; `null` when the cluster did not answer.
   */
  tasks: CaasStackTask[] | null;
};

export type CaasStackVersionSource = CaasStackVersion & {
  stack: string;
  /** The compose file of that version, exactly as it was sent. */
  source: string;
};

export type CaasStackLogs = {
  object: "caas_stack_logs";
  stack: string;
  service: string;
  /**
   * Every replica, interleaved, each line prefixed with its timestamp. A snapshot, not a stream: to follow a service, call again with `since`.
   */
  lines: string[];
};

export type CaasSecret = {
  object: "caas_secret";
  name: string;
  updated_at: string | null;
};

export type CaasSecretList = {
  object: "list";
  data: CaasSecret[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasObjectWrite = {
  object: "caas_object_write";
  name: string;
  /** `false` if the stored value was already this one. */
  changed: boolean;
  /**
   * Stacks that use it. A running service keeps the value it started with: redeploy these (`PUT /v1/caas/{id}/stacks/{stack}` with the same compose) for them to pick up the new one.
   */
  redeploy_needed: string[];
};

export type CaasConfig = {
  object: "caas_config";
  name: string;
  updated_at: string | null;
};

export type CaasConfigList = {
  object: "list";
  data: CaasConfig[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasRegistry = {
  object: "caas_registry";
  server: string;
  username: string;
  updated_at: string | null;
};

export type CaasRegistryList = {
  object: "list";
  data: CaasRegistry[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasClusterDomain = {
  object: "caas_cluster_domain";
  host: string;
  /** The cluster hostname. It cannot be removed. */
  primary: boolean;
  /** Whether the host resolves to the cluster right now. */
  dns_ok: boolean;
  /** The addresses the host resolves to right now. */
  resolves_to: string[];
  /** `null` while the certificate is being issued, or if issuance failed. */
  certificate_expires_at: string | null;
};

export type CaasClusterDomainList = {
  object: "list";
  data: CaasClusterDomain[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasDeployKey = {
  object: "caas_deploy_key";
  /** Shown once. Send it as `Authorization: Bearer <key>` to the webhook. */
  key: string;
  /**
   * Replace `{stack}` with the stack name. A `POST` redeploys the current version of that stack; with `{"images": {"web": "ghcr.io/acme/app:sha"}}` it swaps those images first.
   */
  webhook_url: string;
};

export type CaasBuildTarget = {
  stack: string;
  /** As in the compose file. */
  service: string;
};

export type CaasBuild = {
  object: "caas_build";
  /** Opaque. Builds are addressed by `number`. */
  id: string;
  /** Sequential per service. */
  number: number;
  /**
   * `queued` → `running` → (`deploying`, only with `deploy`) → `succeeded` | `failed` | `canceled`. `succeeded` with an `error` means the image was built but deploying it to its target failed.
   */
  status: "queued" | "running" | "deploying" | "succeeded" | "failed" | "canceled" | "unknown";
  repo: string;
  /** Branch or tag. */
  ref: string;
  /** Directory inside the repository; `null` = its root. */
  path: string | null;
  /** Relative to `path`. `null` = `Dockerfile` if there is one. */
  dockerfile: string | null;
  /**
   * `dockerfile` when the repository has one; otherwise `railpack` (detects the language and builds without a Dockerfile). `null` until the build starts.
   */
  mode: "dockerfile" | "railpack";
  /** The commit that was built. `null` until the clone. */
  commit: string | null;
  /**
   * The image by digest in your cluster registry, ready for a compose file. Being a digest, rolling a stack back brings back the same bytes. `null` until the build succeeds.
   */
  image: string | null;
  /** Name in the cluster registry. */
  image_name: string;
  /** Where the image is deployed when the build succeeds. `null` = build only. */
  deploy: CaasBuildTarget & ({
    /** The stack version the build created. `null` until then. */
    version: number | null;
  }) | null;
  error: string | null;
  /** `push` = a push to a connected repository; `platform` = started by TruoCloud. */
  origin: "api" | "rerun" | "push" | "platform" | "unknown";
  /** The cluster node that ran it, 0 to 2. */
  member: number | null;
  created_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  /** Duration, once finished. */
  seconds: number | null;
  /** The image was removed from the registry to free space. */
  pruned: boolean;
  /** The `id` of the source it built, if any. */
  source_id: string | null;
  /** The preview environment that asked for it, if any. */
  preview: string | null;
};

export type CaasBuildList = {
  object: "list";
  data: CaasBuild[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasBuildStarted = CaasBuild & {
  /**
   * Starting from a source: `true` when a build of that source was already waiting in the queue and that build is returned instead of a new one. It clones the branch when it starts, so it builds the latest push too. Always `false` for a public repository.
   */
  coalesced: boolean;
};

export type CaasStartBuildRequest = {
  /**
   * An `https` URL of a **public** repository. For a private one, connect it as a source and send `source` instead.
   */
  repo?: string;
  /** Branch or tag. Defaults to `main`. */
  ref?: string;
  /** Directory inside the repository to build. Defaults to its root. */
  path?: string;
  /** Relative to `path`. Without it: `Dockerfile` if there is one, otherwise automatic detection. */
  dockerfile?: string;
  /** Name in the cluster registry. Defaults to the repository name. */
  image?: string;
  /**
   * Deploy the image as a new version of this stack service when the build succeeds. The stack must already be deployed with that service; the rest of its compose file is kept.
   */
  deploy?: {
    stack: string;
    service: string;
  } | null;
  /**
   * Build a connected repository (`GET /v1/caas/{id}/sources`) with its own settings, instead of `repo`. With it, only `ref` and `deploy` may be sent, as in `POST /v1/caas/{id}/sources/{name}/build`.
   */
  source?: string;
};

export type CaasBuildLog = {
  object: "caas_build_log";
  number: number;
  /**
   * `queued` → `running` → (`deploying`, only with `deploy`) → `succeeded` | `failed` | `canceled`. `succeeded` with an `error` means the image was built but deploying it to its target failed.
   */
  status: "queued" | "running" | "deploying" | "succeeded" | "failed" | "canceled" | "unknown";
  /** Pass it as `offset` on the next call. */
  offset: number;
  /** The log from the requested `offset` on. */
  text: string;
  /** `true` once the build no longer changes: stop polling. */
  done: boolean;
};

export type CaasSource = {
  object: "caas_source";
  /** Opaque. Sources are addressed by `name`. */
  id: string;
  name: string;
  /** `github`: through the TruoCloud GitHub App. `git`: any Git server over SSH, with a deploy key. */
  provider: "github" | "git";
  /** The repository, for display. Never carries credentials. */
  repo: string;
  branch: string;
  path: string | null;
  dockerfile: string | null;
  /** Name in the cluster registry. */
  image: string;
  deploy: CaasBuildTarget & Record<string, unknown> | null;
  /** A push to `branch` builds (and deploys, with `deploy`). */
  auto_deploy: boolean;
  /** `git` only: the OpenSSH public key to add to the repository as a **read-only** deploy key. */
  deploy_key: string | null;
  /** `git` only: point the repository's push webhook here, signed with the `webhook_secret`. */
  webhook_url: string | null;
  /**
   * `git` only: the server's SSH host key seen on the first clone is the only one accepted afterwards. If the server changes its key, `PATCH` with `reset_host_key: true`.
   */
  host_key_pinned: boolean | null;
  last_push_at: string | null;
  last_commit: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type CaasSourceList = {
  object: "list";
  data: CaasSource[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasSourceWithSecret = CaasSource & {
  /**
   * `git` only, and **shown once**: the secret that signs the push webhook (HMAC signature on GitHub, Gitea, Forgejo, and Bitbucket; secret token on GitLab). `null` for `github` sources, which receive pushes through the app.
   */
  webhook_secret: string | null;
};

export type CaasCreateSourceRequest = {
  /** Defaults to `github`. */
  provider?: "github" | "git";
  /** Unique in the service. Defaults to `image`. */
  name?: string;
  /**
   * `github`: `owner/name`. `git`: an SSH URL, `git@host:owner/repo.git` or `ssh://git@host[:port]/owner/repo.git`.
   */
  repo: string;
  /** Defaults to `main`. */
  branch?: string;
  /** Directory inside the repository to build. Defaults to its root. */
  path?: string;
  /** Relative to `path`. Without it: `Dockerfile` if there is one, otherwise automatic detection. */
  dockerfile?: string;
  /** Name in the cluster registry. Defaults to the repository name. */
  image?: string;
  /**
   * Deploy the image as a new version of this stack service when the build succeeds. The stack must already be deployed with that service; the rest of its compose file is kept.
   */
  deploy?: {
    stack: string;
    service: string;
  } | null;
  /** Defaults to `true`. */
  auto_deploy?: boolean;
};

/** Only what is sent changes. The repository and provider cannot change: delete and create again. */
export type CaasUpdateSourceRequest = {
  branch?: string;
  /** `null` = the repository root. */
  path?: string | null;
  /** `null` = detect. */
  dockerfile?: string | null;
  /** Name in the cluster registry. Defaults to the repository name. */
  image?: string;
  /** `null` = build only, do not deploy. */
  deploy?: {
    stack: string;
    service: string;
  } | null;
  auto_deploy?: boolean;
  /** `git` only: forget the pinned SSH host key; the next clone pins the server's current one. */
  reset_host_key?: boolean;
};

export type CaasSourceBuildRequest = {
  /**
   * Another branch or tag of the repository. Defaults to the source `branch`. A different `ref` without `deploy` builds only: a branch never lands on the source stack unless you name that stack.
   */
  ref?: string;
  /** Where the image goes when the build succeeds, instead of the source target. `null` = build only. */
  deploy?: {
    stack: string;
    service: string;
  } | null;
};

export type CaasGithub = {
  object: "caas_github";
  /** `false` while the GitHub connection is not offered yet. */
  available: boolean;
  app: {
    slug: string;
    url: string;
  } | null;
  /** The app installations connected to this service. */
  installations: ({
    installation_id: number;
    /** The GitHub user or organization. */
    account: string;
    connected_at: string | null;
  })[];
};

export type CaasGithubInstallLink = {
  object: "caas_github_install_link";
  /** Open it in a browser signed in to GitHub. */
  url: string;
  /** One hour after it was issued. */
  expires_at: string | null;
};

export type CaasPreview = {
  object: "caas_preview";
  name: string;
  /**
   * `building` (the branch is building) → `deploying` → `ready` (the address answers over HTTPS) | `failed` (see `error`; a new push or `POST …/build` tries again). `closing` → `closed` once its stack, secret and database are gone.
   */
  status: "building" | "deploying" | "ready" | "failed" | "closing" | "closed" | "unknown";
  /** Where it answers. */
  url: string;
  /** The branch it builds. */
  ref: string;
  /** The connected repository it builds from. */
  source: string | null;
  /** The production stack its compose file is derived from. */
  base_stack: string;
  /** The service of `base_stack` that runs the built image. */
  service: string;
  /** Its own stack, `pv-<name>`. */
  stack: string;
  pr_url: string | null;
  /** Its own empty database, when it was opened with one. Never the URL or the password. */
  database: {
    dbaas_service_id: string;
    /** The preview secret that holds its URL, mounted with the production secret name. */
    secret: string;
    database: string;
    user: string;
  } | null;
  /** The `number` of its latest build. */
  last_build: number | null;
  last_commit: string | null;
  error: string | null;
  /** Hours without a push before it closes by itself. */
  ttl_hours: number;
  expires_at: string | null;
  ready_at: string | null;
  closed_at: string | null;
  /** `api`, `expired`, or the state the service went to. */
  closed_reason: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type CaasPreviewList = {
  object: "list";
  data: CaasPreview[];
  has_more: false;
  next_cursor: null;
  /** Previews were enabled on this service (`POST …/previews/enable`). */
  enabled: boolean;
  /** How many may be open at once. */
  limit: number;
  wildcard: string;
};

export type CaasOpenPreviewRequest = {
  /** The connected repository of production (`GET /v1/caas/{id}/sources`). */
  source: string;
  /** The branch of the pull request. */
  ref: string;
  /** Defaults to the branch, shortened. It becomes the address: `<name>.<cluster name>`. */
  name?: string;
  /** Defaults to the source target stack. */
  base_stack?: string;
  /** Defaults to the source target service. */
  service?: string;
  pr_url?: string;
  /** Defaults to 24. */
  ttl_hours?: number;
  /** Give the preview its own empty database instead of the production one. */
  database?: {
    /** A PostgreSQL DBaaS service of the same account. */
    dbaas_service_id: string;
    /** The secret of `base_stack` that holds the database URL. */
    secret: string;
  };
  /**
   * Without `database`, a production stack with secrets is refused: the preview would share them, database included. `true` says none of them leads to production data.
   */
  shared_secrets?: boolean;
};

export type CaasPreviewBuild = {
  object: "caas_preview_build";
  preview: string;
  /** Follow it in `GET /v1/caas/{id}/builds/{number}`. */
  build: number | null;
  /** A build of this preview was already waiting and builds the latest push too. */
  coalesced: boolean;
};

export type CaasAddonCatalog = {
  object: "caas_addon_catalog";
  engines: ({
    engine: string;
    version: string;
    default_variable: string;
    local: {
      /** `false` on three-node services: the data cannot live on a single node. */
      available: boolean;
      min_memory_mb: number;
      default_memory_mb: number;
    };
    managed: {
      available: boolean;
      /** Services of this account that can hold it. */
      dbaas_service_ids: string[];
    };
  })[];
  /** What the plan leaves for `local` databases and caches. */
  memory: {
    plan_mb: number;
    system_reserve_mb: number;
    used_mb: number;
    free_mb: number;
  };
  keys: string[];
  limit: number;
  count: number;
};

export type CaasAddon = {
  object: "caas_addon";
  name: string;
  /** `postgresql`, `mysql` or `valkey`. */
  engine: string;
  version: string;
  /**
   * `local` runs inside the service’s own machine, on its disk. `managed` is a database in a managed PostgreSQL service of the same account.
   */
  mode: "local" | "managed";
  status: "creating" | "ready" | "failed" | "deleting" | "unknown";
  error: string | null;
  /** `local` only: memory reserved and capped for the engine. */
  memory_mb: number | null;
  /** `managed` only. */
  dbaas_service_id: string | null;
  /** Reachable from the stacks of this service only. */
  host: string;
  port: number;
  database: string;
  user: string;
  /**
   * Write it as the value of an environment variable in a compose file to receive the connection URL. Replace `URL` with `HOST`, `PORT`, `USER`, `PASSWORD` or `DATABASE` for a single part.
   */
  reference: string;
  default_variable: string;
  /**
   * `false` for `local`: its data is carried by the machine’s daily backup only, with no point-in-time restore.
   */
  managed_backups: boolean;
  /** `null` if the cluster did not answer. */
  running: boolean | null;
  created_at: string | null;
  updated_at: string | null;
};

export type CaasAddonList = {
  object: "list";
  data: CaasAddon[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CaasAddonDetail = {
  object: "caas_addon";
  name: string;
  /** `postgresql`, `mysql` or `valkey`. */
  engine: string;
  version: string;
  /**
   * `local` runs inside the service’s own machine, on its disk. `managed` is a database in a managed PostgreSQL service of the same account.
   */
  mode: "local" | "managed";
  status: "creating" | "ready" | "failed" | "deleting" | "unknown";
  error: string | null;
  /** `local` only: memory reserved and capped for the engine. */
  memory_mb: number | null;
  /** `managed` only. */
  dbaas_service_id: string | null;
  /** Reachable from the stacks of this service only. */
  host: string;
  port: number;
  database: string;
  user: string;
  /**
   * Write it as the value of an environment variable in a compose file to receive the connection URL. Replace `URL` with `HOST`, `PORT`, `USER`, `PASSWORD` or `DATABASE` for a single part.
   */
  reference: string;
  default_variable: string;
  /**
   * `false` for `local`: its data is carried by the machine’s daily backup only, with no point-in-time restore.
   */
  managed_backups: boolean;
  /** `null` if the cluster did not answer. */
  running: boolean | null;
  created_at: string | null;
  updated_at: string | null;
  /** Stacks whose compose references it. */
  connected_stacks: string[];
  /** `local` only: the last good backup of the machine. */
  last_machine_backup_at: string | null;
};

export type LbReplica = {
  /** Stable identifier of the replica. */
  label: string;
  public_ip: string | null;
  /** `null` = could not be verified (provisioning, or being rebuilt after a failure). */
  healthy: boolean | null;
};

export type LoadBalancer = {
  object: "load_balancer";
  id: string;
  status: "active" | "pending" | "suspended" | "terminated" | "cancelled" | "fraud" | "unknown";
  /**
   * Provisioning progress. Distinct from `status`, which is the **contract** state in billing. Until it is `active`, writing listeners returns `400 unsupported_for_product`.
   */
  provisioning_state: "draft" | "provisioning" | "active" | "suspended" | "terminated" | "error" | "unknown";
  /**
   * The balancer's stable name. Point your DNS records here, not at the IP: with a `pair` it resolves to both public IPs and drops the one of a replica that is down.
   */
  hostname: string | null;
  /**
   * The IP traffic enters through (the first replica in a `pair`). It can move to another machine on failure: that is part of how the service recovers, which is why it is not what belongs in DNS.
   */
  public_ip: string | null;
  /**
   * Every public IP of the service, in replica order: one for `single`, two for `pair`. Empty until provisioning assigns them.
   */
  public_ips: string[];
  /** `null` when the control plane could not be reached. */
  topology: "single" | "pair";
  /** State of each replica. Empty when the control plane could not be reached. */
  replicas: LbReplica[];
  /**
   * Is the balancer responding? With a `pair`, `true` as soon as one replica serves. `null` = could not be verified, which is different from `false`: it happens while provisioning. It says nothing about the health of your backends — that is in `GET /v1/load-balancers/{id}/stats`.
   */
  healthy: boolean | null;
  /**
   * A replica has not received the latest listener configuration yet (it is being rebuilt); the service converges it on its own. `null` when the control plane could not be reached.
   */
  config_pending: boolean | null;
  listener_count: number | null;
  /**
   * Which `/v1` endpoints respond for THIS service. A capability set to `false` returns `400 unsupported_for_product`.
   */
  capabilities: Record<string, boolean>;
};

export type LoadBalancerList = {
  object: "list";
  data: LoadBalancer[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type LbListener = {
  object: "lb_listener";
  id: string;
  name: string;
  /**
   * `tcp` balances at the connection level and works for any protocol. `http` understands the request and is what enables routing by domain.
   */
  protocol: "http" | "tcp";
  port: number;
  /**
   * `passthrough` hands TLS to your backends intact. `terminate` decrypts it at the balancer —requires `protocol: http` and `domain`— and traffic to your backends travels in plaintext over the internal network.
   */
  tls: "none" | "passthrough" | "terminate";
  domain: string | null;
  /**
   * `source` always sends each origin IP to the same backend: it is what you use when the application keeps sessions in memory.
   */
  algorithm: "roundrobin" | "leastconn" | "source";
  health_check: {
    /**
     * `tcp` opens a connection. `http` requests `path` in plaintext. `https` requests `path` over TLS without validating the certificate (use it for backends that only speak TLS; an `http` probe against port 443 always fails).
     */
    type: "tcp" | "http" | "https";
    path: string | null;
    interval_ms: number;
    /** HTTP status the probe expects (`http`/`https`). `null` = any 2xx/3xx. */
    expect_status: number | null;
    /** Text the probe expects in the response body (`http`/`https`). */
    expect_body: string | null;
    /** Consecutive passing probes before a backend is back in rotation. `null` = 2. */
    healthy_threshold: number | null;
    /** Consecutive failing probes before a backend is taken out of rotation. `null` = 3. */
    unhealthy_threshold: number | null;
  };
  /**
   * Send the PROXY protocol v2 header to the backends so they see the real client IP. The backends must expect it, or every connection fails.
   */
  proxy_protocol: boolean;
  /** CIDR ranges allowed to connect. Empty = any source. */
  allowed_sources: string[];
  /**
   * HTTP mode: the balancer adds `X-Forwarded-For`, `X-Forwarded-Proto` and `X-Forwarded-Port` so your backends see the visitor, not the balancer.
   */
  forwarded_headers: boolean;
  /** Port 80 answers plain HTTP with a 301 to this HTTPS listener. */
  redirect_http: boolean;
  /** Session affinity by cookie (HTTP mode). `null` = none. */
  sticky_sessions: {
    type: "cookie";
    cookie_name: string;
  } | null;
  backends: ({
    ip: string;
    port: number;
    weight: number | null;
  })[];
};

export type LbListenerList = {
  object: "list";
  data: LbListener[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type LbBackend = {
  object: "lb_backend";
  id: string;
  listener: string;
  /** The backend's IP or hostname. */
  ip: string;
  port: number;
  /** Traffic share relative to the listener's other backends. Defaults to 1. */
  weight: number | null;
};

export type LbBackendList = {
  object: "list";
  data: LbBackend[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type LbStats = {
  object: "lb_stats";
  listeners: ({
    listener: string;
    protocol: "http" | "tcp" | "unknown";
    port: number | null;
    state: "up" | "down" | "unknown";
    /** Connections in flight. */
    sessions: number;
    bytes_in: number;
    bytes_out: number;
    backends: ({
      /** The backend as declared, in `host:port` form. */
      target: string;
      health: "healthy" | "unhealthy" | "unknown";
    })[];
  })[];
};

/** One bucket. Every field is `null` when there is no data for it (a gap, not a zero). */
export type LbHistoryPoint = {
  /** Start of the bucket (ISO 8601, UTC). */
  at: string;
  /** New connections per second. */
  connections_per_sec: number | null;
  bytes_in_per_sec: number | null;
  bytes_out_per_sec: number | null;
  /** Average concurrent connections. */
  sessions_avg: number | null;
  /** Peak concurrent connections. */
  sessions_max: number | null;
  /** Lowest number of healthy backends seen in the bucket. */
  backends_up_min: number | null;
  backends_total: number | null;
};

export type LbStatsHistory = {
  object: "lb_stats_history";
  /**
   * Window to return. Bucket size: `1h` → 1 min, `6h` → 5 min, `24h` → 15 min, `7d` → 1 h, `14d` → 2 h. Samples are kept 14 days.
   */
  range: "1h" | "6h" | "24h" | "7d" | "14d";
  bucket_seconds: number;
  from: string;
  to: string;
  /** All listeners together. */
  total: LbHistoryPoint[];
  listeners: ({
    listener: string;
    points: LbHistoryPoint[];
  })[];
};

export type ObjectStorage = {
  object: "object_storage";
  service: string | null;
  status: "active" | "suspended" | "error";
  /** The S3 endpoint. Configure your client with `addressing_style=path`. */
  endpoint: string;
  storage_bytes: number;
  objects: number;
  buckets: number;
  /** Downloaded in the last 30 days. */
  egress_used_bytes: number;
  /** The period's included egress, derived from the storage in use. */
  egress_included_bytes: number;
  requests_30d: number;
};

export type StorageBucketCachePolicy = {
  /**
   * Use the `Cache-Control` each object was uploaded with. When `false`, the bucket's settings apply to every object.
   */
  respect_origin_cache_control: boolean;
  /**
   * Applied to objects that have no `Cache-Control` of their own. `no-cache` for files that change under the same name (manifests); `public, max-age=31536000, immutable` for files with a version in the name. `null` = none.
   */
  default_cache_control: string | null;
  /**
   * How long the edge keeps a copy when neither the object nor `default_cache_control` set a lifetime. `0` = do not cache. `null` = the service default.
   */
  edge_ttl_seconds: number | null;
  /**
   * On a public bucket, overwriting or deleting an object purges the old copy from every edge location within seconds.
   */
  purge_on_write: boolean;
};

export type StorageBucket = {
  object: "storage_bucket";
  id: string;
  name: string;
  /**
   * `public` publishes the bucket at a read-only URL (`public_url`). `private` withdraws it: objects remain accessible with a key or a presigned URL.
   */
  access: "private" | "public";
  objects: number;
  size_bytes: number;
  /** The anonymous read base URL. `null` while the bucket is private. */
  public_url: string | null;
  /** Cache what `public_url` serves at the edge. On by default when the bucket is made public. */
  cdn: boolean;
  cache_policy: StorageBucketCachePolicy;
  /** Null for a bucket created by a direct S3 client, which has no registry row. */
  created_at: string | null;
};

export type StorageBucketList = {
  object: "list";
  data: StorageBucket[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type StorageCachePurge = {
  object: "storage_cache_purge";
  /** Keys or prefixes accepted by the purge. */
  purged: number;
};

export type StorageDeletion = {
  object: "storage_deletion";
  bucket: string;
  /** Objects actually deleted. */
  deleted: number;
};

export type StorageBucketMetrics = {
  object: "storage_bucket_metrics";
  bucket: string;
  range: "7d" | "30d" | "90d";
  storage_bytes: number;
  /** Difference against the first snapshot in the range. Negative if the bucket shrank. */
  storage_delta_bytes: number;
  objects: number;
  objects_delta: number;
  egress_used_bytes: number;
  egress_included_bytes: number;
  /** Always 30 days, regardless of `range`. */
  requests_30d: number;
  /** Reads as a percentage of the range's total requests. */
  get_pct: number;
  /** One point per UTC day. Empty until there are snapshots. */
  storage_series: ({
    date: string;
    bytes: number;
  })[];
  /** One point per UTC day. Empty if there was no traffic in the range. */
  requests_series: ({
    date: string;
    get: number;
    put: number;
  })[];
  /** How much left through the edge cache versus the origin. */
  egress_by_origin: ({
    label: string;
    bytes: number;
  })[];
};

export type StorageObject = {
  object: "storage_object";
  id: string;
  /** Relative to the bucket. Folders end in `/`. */
  key: string;
  /** The key's last segment. */
  name: string;
  /**
   * A folder is not an object: it is a shared prefix. It is listed for navigation, and has no size or date.
   */
  is_folder: boolean;
  /** Inferred from the extension, not read from the object. */
  content_type: string | null;
  size_bytes: number | null;
  last_modified: string | null;
};

export type StorageObjectList = {
  object: "list";
  data: StorageObject[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type StoragePresignedUrl = {
  object: "storage_presigned_url";
  url: string;
  method: "GET" | "PUT";
  expires_in: number;
  expires_at: string | null;
};

export type StorageAccessKey = {
  object: "storage_access_key";
  /** Currently equal to `access_key_id`; still treat it as the resource's identifier. */
  id: string;
  name: string;
  /** What goes in the S3 client. */
  access_key_id: string;
  /** The bucket the key is limited to, or `*` for all. */
  scope: string;
  /**
   * `read` only downloads, `readwrite` uploads and deletes, `full` adds bucket management through the S3 protocol.
   */
  permission: "read" | "readwrite" | "full";
  created_at: string | null;
  last_used: string | null;
};

export type StorageAccessKeyList = {
  object: "list";
  data: StorageAccessKey[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type StorageAccessKeyWithSecret = StorageAccessKey & {
  /**
   * Appears **exactly once**, in this response. It is not stored in plaintext on our side and no endpoint recovers it: if it is lost, the way out is to issue another key and rotate the application.
   */
  secret_access_key: string;
};

export type MailGatewayUsage = {
  object: "mail_gateway_usage";
  /** The current UTC calendar month, `YYYY-MM`. It is the period that gets billed. */
  period: string;
  /** Sends accepted during the period. */
  sends: number;
  /**
   * Sends rejected by the gateway before reaching SES (unverified domain, suspended tenant, invalid payload). They are not billed.
   */
  rejected: number;
};

export type MailGateway = {
  object: "mail_gateway";
  id: string;
  status: "active" | "suspended" | "deprovisioned" | "unknown";
  plan: string | null;
  /**
   * Where sending happens. Sending does NOT go through this API: it goes against this endpoint with an API key from `POST /v1/mail-gateway/keys`.
   */
  api_endpoint: string;
  /**
   * The tenant's SES config set. It reports the delivery events that feed `/metrics` and `/messages`; `null` means the tenant has no metrics yet.
   */
  config_set: string | null;
  domain_count: number;
  /** Active and revoked API keys. */
  key_count: number;
  usage_month: MailGatewayUsage;
  created_at: string | null;
};

export type MailGatewayMetrics = {
  object: "mail_gateway_metrics";
  range: "7d" | "30d" | "90d";
  sends: number;
  /**
   * Change versus the previous period, as a fraction (`0.12` = +12%). `null` when the previous period had no sends: dividing by zero is not a 0%.
   */
  sends_delta_pct: number | null;
  /** A 0–1 fraction, not a percentage. */
  delivery_rate: number;
  open_rate: number;
  bounce_rate: number;
  complaint_rate: number;
  /**
   * The SES bounce threshold. Crossing it puts the whole platform's sending reputation at risk, so the gateway suspends before getting there.
   */
  bounce_rate_limit: number;
  complaint_rate_limit: number;
  complaints: number;
  /** The daily series for the range. */
  series: ({
    /** Start of the UTC day, ISO 8601. */
    date: string | null;
    sends: number;
    opens: number;
    bounces: number;
  })[];
  /** Empty when there were no deliveries in the range. */
  latency: ({
    /** The measured stage. Currently only `send_to_delivery`. */
    stage: string;
    p50_seconds: number;
    p95_seconds: number;
    p99_seconds: number;
  })[];
  by_domain: ({
    domain: string;
    sends: number;
    delivery_rate: number;
    open_rate: number;
    bounce_rate: number;
  })[];
};

export type MailGatewayDnsRecord = {
  /** What the record is for. Current values: `dkim`, `spf`, `mail_from_mx`, `mail_from_spf`, `dmarc`. */
  purpose: string;
  type: string;
  /** The record's full name, without the trailing dot. */
  host: string;
  value: string;
  /**
   * `info` = nothing verifies it, but publishing it improves deliverability. `pending` = SES has not seen it yet.
   */
  status: "pending" | "verified" | "info" | "unknown";
};

export type MailGatewayDomain = {
  object: "mail_gateway_domain";
  id: string;
  domain: string;
  status: "pending" | "verified" | "failed" | "unknown";
  verified_at: string | null;
  /** The records that must be published in the domain's zone. */
  records: MailGatewayDnsRecord[];
};

export type MailGatewayDomainList = {
  object: "list";
  data: MailGatewayDomain[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type MailGatewayMessage = {
  object: "mail_gateway_message";
  id: string;
  recipient: string | null;
  subject: string | null;
  status: "queued" | "delivered" | "opened" | "deferred" | "bounced" | "complained" | "unknown";
  /** The `mg-category` tag set on the send, if any was set. */
  category: string | null;
  from_domain: string | null;
  /** The time of the message's latest event, not of the send. */
  occurred_at: string | null;
};

export type MailGatewayMessageList = {
  object: "list";
  data: MailGatewayMessage[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type MailGatewayKey = {
  object: "mail_gateway_key";
  id: string;
  /** A display prefix, to recognize the key without seeing it whole. */
  hint: string | null;
  status: "active" | "revoked" | "unknown";
  /**
   * The full key. **Only present in the creation response, exactly once**: we store this key's hash, so there is no way to recover it later — not even for us. In the listing it is always `null`.
   */
  secret: string | null;
  /** Where this key is used: `POST {api_endpoint}/emails`. */
  api_endpoint: string;
  created_at: string | null;
};

export type MailGatewayKeyList = {
  object: "list";
  data: MailGatewayKey[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type MailGatewaySmtp = {
  object: "mail_gateway_smtp";
  host: string;
  /** SMTPS, implicit TLS from the greeting. There is no STARTTLS on 587. */
  port: number;
  username: string;
  /** `suspended` = SMTP sending is cut off, usually over reputation or unpaid bills. */
  status: "active" | "suspended" | "revoked" | "unknown";
  config_set: string | null;
};

export type MailGatewaySmtpCredentials = {
  object: "mail_gateway_smtp";
  host: string;
  /** SMTPS, implicit TLS from the greeting. There is no STARTTLS on 587. */
  port: number;
  username: string;
  /** `suspended` = SMTP sending is cut off, usually over reputation or unpaid bills. */
  status: "active" | "suspended" | "revoked" | "unknown";
  config_set: string | null;
  /** The SMTP password in plaintext. Treat it as a secret: it sends on your behalf. */
  password: string;
};

export type ImageUsage = {
  object: "image_usage";
  /** The UTC calendar month, `YYYY-MM`. It is the period that gets billed. */
  period: string;
  /** Cache misses served: real CPU work by the engine. Cached hits do not count here. */
  transformations: number;
  /** Images delivered (hits + misses). */
  deliveries: number;
  /** Egress traffic, in bytes. */
  bytes_out: number;
  errors: number;
};

export type ImageServices = {
  object: "image_services";
  id: string;
  status: "active" | "suspended" | "deleted" | "unknown";
  /** The plan. `free` has a hard cap: the service stops at the quota. */
  tier: string;
  /**
   * The delivery plane. Transformations are requested against `{api_endpoint}/v1/img?url=…` with a token from `POST /v1/images/keys`, and signed URLs are served from `{api_endpoint}/s/…`. Delivery does NOT go through this API.
   */
  api_endpoint: string;
  /** Origins in the allowlist. **Zero means nothing is served**: the allowlist is fail-closed by design. */
  origin_count: number;
  usage_month: ImageUsage;
  created_at: string | null;
};

export type ImageUsageReport = {
  object: "image_usage_report";
  period: string;
  tier: string;
  usage: ImageUsage;
  /** What the plan's quota includes. */
  included: {
    /** The base monthly price of the plan, in USD. */
    base_usd: number;
    transformations: number;
    deliveries: number;
    bytes_gb: number;
    /** true = the plan stops serving at the quota instead of billing overage (the free plan). */
    hard_cap: boolean;
  };
  /** Consumption beyond the quota. */
  overage: {
    transformations: number;
    deliveries: number;
    bytes_gb: number;
    /** What the overage adds to the invoice, in USD. */
    amount_usd: number;
  };
  /** Base + overage for the period, in USD. */
  total_usd: number;
  /** Daily series, oldest first. */
  series: ({
    /** UTC day, `YYYY-MM-DD`. */
    day: string;
    transformations: number;
    deliveries: number;
    bytes_out: number;
  })[];
};

export type ImageOrigin = {
  object: "image_origin";
  pattern: string;
};

export type ImageOriginList = {
  object: "list";
  data: ImageOrigin[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type ImageOriginCreate = {
  /**
   * A hostname (`images.example.com`) or a wildcard for its subdomains (`*.example.com`). Lowercased on save.
   */
  pattern: string;
};

export type ImageKey = {
  object: "image_key";
  /**
   * The full `imgt_…` token, **exactly once**: only its hash is stored, so there is no way to show it again. It authenticates the delivery plane (`GET {api_endpoint}/v1/img` and `POST {api_endpoint}/v1/sign`), never this API.
   */
  token: string;
  api_endpoint: string;
};

export type ImageRotateRequest = {
  /**
   * How long the previous credential stays valid after the rotation, in seconds (up to 7 days). With `0` it dies immediately.
   */
  grace_seconds?: number;
};

export type ImageSigningSecret = {
  object: "image_signing_secret";
  /**
   * The per-tenant HMAC-SHA256 secret that signs delivery URLs. It belongs on your server, **never in the browser**: anyone holding it can mint URLs that serve — and bill — through your tenant.
   */
  secret: string;
  /**
   * After a rotation with `grace_seconds`, until when URLs signed with the previous secret keep working. `null` outside a grace window.
   */
  previous_valid_until: string | null;
};

export type ServerlessKv = {
  object: "serverless_kv";
  id: string;
  status: "active" | "suspended" | "deleted" | "unknown";
  /** The plan. `free` has a hard cap: the service stops at the quota. */
  tier: string;
  /**
   * The data plane. Keys are read and written against `{api_endpoint}/v1/ns/{namespace}/keys/{key}` with a token from `POST /v1/serverless/kv/keys`. Data does NOT go through this API.
   */
  api_endpoint: string;
  limits: {
    reads_month: number;
    writes_month: number;
    storage_gb: number;
    /** true = the plan stops serving at the quota instead of billing overage (the free plan). */
    hard_cap: boolean;
  };
  usage_month: {
    /** The UTC calendar month, `YYYY-MM`. It is the period that gets billed. */
    period: string;
    reads: number;
    writes: number;
    /** The month's storage peak, sampled daily. */
    storage_bytes: number;
  };
};

export type ServerlessKvUsage = {
  object: "serverless_kv_usage";
  /** The UTC calendar month, `YYYY-MM`. It is the period that gets billed. */
  period: string;
  /** The plan. `free` has a hard cap: the service stops at the quota. */
  tier: string;
  usage: {
    reads: number;
    writes: number;
    storage_bytes: number;
  };
  included: {
    base_usd: number;
    reads: number;
    writes: number;
    storage_gb: number;
    /** true = the plan stops serving at the quota instead of billing overage (the free plan). */
    hard_cap: boolean;
  };
  overage: {
    reads: number;
    writes: number;
    storage_gb: number;
    amount_usd: number;
  };
  /** Base + overage for the period, in USD. */
  total_usd: number;
  /** Daily series, oldest first. */
  series: ({
    /** UTC day, `YYYY-MM-DD`. */
    day: string;
    reads: number;
    writes: number;
  })[];
};

export type ServerlessKey = {
  object: "serverless_key";
  service: "kv" | "cron" | "db" | "functions";
  /**
   * The full tenant token (`kvt_…`/`crt_…`/`dbt_…`/`fnt_…`), **exactly once**: only its hash is stored, so there is no way to show it again. It authenticates the data plane of that service's `api_endpoint`, never this API.
   */
  token: string;
  api_endpoint: string;
};

export type ServerlessRotateRequest = {
  /**
   * How long the previous token stays valid after the rotation, in seconds (up to 7 days). With `0` it dies immediately.
   */
  grace_seconds?: number;
};

export type ServerlessCron = {
  object: "serverless_cron";
  id: string;
  status: "active" | "suspended" | "deleted" | "unknown";
  /** The plan. `free` has a hard cap: the service stops at the quota. */
  tier: string;
  /**
   * The data plane. Schedules are managed against `{api_endpoint}/v1/schedules` with a token from `POST /v1/serverless/cron/keys/rotate`. Scheduling does NOT go through this API.
   */
  api_endpoint: string;
  schedule_count: number;
  limits: {
    max_schedules: number;
    executions_month: number;
    /** true = the plan stops serving at the quota instead of billing overage (the free plan). */
    hard_cap: boolean;
  };
  usage_month: {
    /** The UTC calendar month, `YYYY-MM`. It is the period that gets billed. */
    period: string;
    /** Webhook deliveries fired this month (successful or failed). */
    executions: number;
    failures: number;
  };
};

export type ServerlessCronUsage = {
  object: "serverless_cron_usage";
  /** The UTC calendar month, `YYYY-MM`. It is the period that gets billed. */
  period: string;
  /** The plan. `free` has a hard cap: the service stops at the quota. */
  tier: string;
  usage: {
    executions: number;
    failures: number;
  };
  included: {
    base_usd: number;
    executions: number;
    max_schedules: number;
    /** true = the plan stops serving at the quota instead of billing overage (the free plan). */
    hard_cap: boolean;
  };
  overage: {
    executions: number;
    amount_usd: number;
  };
  total_usd: number;
  /** Daily series, oldest first. */
  series: ({
    /** UTC day, `YYYY-MM-DD`. */
    day: string;
    executions: number;
    failures: number;
  })[];
};

export type ServerlessDb = {
  object: "serverless_db";
  id: string;
  status: "active" | "suspended" | "deleted" | "unknown";
  /** The plan. `free` has a hard cap: the service stops at the quota. */
  tier: string;
  /**
   * The data plane. SQL runs against `{api_endpoint}/v1/db/{namespace}/query` (D1-compatible) with a token from `POST /v1/serverless/db/keys/rotate`. Queries do NOT go through this API.
   */
  api_endpoint: string;
  /** The live databases. A namespace is created lazily by its first query. */
  namespaces: string[];
  limits: {
    max_namespaces: number;
    rows_read_month: number;
    rows_written_month: number;
    storage_gb: number;
    /** true = the plan stops serving at the quota instead of billing overage (the free plan). */
    hard_cap: boolean;
  };
  usage_month: {
    /** The UTC calendar month, `YYYY-MM`. It is the period that gets billed. */
    period: string;
    rows_read: number;
    rows_written: number;
    /** The month's storage peak, sampled daily. */
    storage_bytes: number;
  };
};

export type ServerlessDbUsage = {
  object: "serverless_db_usage";
  /** The UTC calendar month, `YYYY-MM`. It is the period that gets billed. */
  period: string;
  /** The plan. `free` has a hard cap: the service stops at the quota. */
  tier: string;
  usage: {
    rows_read: number;
    rows_written: number;
    storage_bytes: number;
  };
  included: {
    base_usd: number;
    rows_read: number;
    rows_written: number;
    storage_gb: number;
    max_namespaces: number;
    /** true = the plan stops serving at the quota instead of billing overage (the free plan). */
    hard_cap: boolean;
  };
  overage: {
    rows_read: number;
    rows_written: number;
    storage_gb: number;
    amount_usd: number;
  };
  total_usd: number;
  /** Daily series, oldest first. */
  series: ({
    /** UTC day, `YYYY-MM-DD`. */
    day: string;
    rows_read: number;
    rows_written: number;
  })[];
};

export type ServerlessFunctions = {
  object: "serverless_functions";
  id: string;
  status: "active" | "suspended" | "deleted" | "unknown";
  /** The plan. `free` has a hard cap: the service stops at the quota. */
  tier: string;
  /**
   * The data plane. Functions are deployed against `{api_endpoint}/v1/functions` (the Workers fetch contract) with a token from `POST /v1/serverless/functions/keys/rotate`, and invoked at their public `{api_endpoint}/f/{slug}` URL. Neither goes through this API.
   */
  api_endpoint: string;
  function_count: number;
  limits: {
    max_functions: number;
    invocations_month: number;
    /** true = the plan stops serving at the quota instead of billing overage (the free plan). */
    hard_cap: boolean;
  };
  usage_month: {
    /** The UTC calendar month, `YYYY-MM`. It is the period that gets billed. */
    period: string;
    invocations: number;
    errors: number;
    /** Total execution time this month, in milliseconds. */
    duration_ms: number;
  };
};

export type ServerlessFunctionsUsage = {
  object: "serverless_functions_usage";
  /** The UTC calendar month, `YYYY-MM`. It is the period that gets billed. */
  period: string;
  /** The plan. `free` has a hard cap: the service stops at the quota. */
  tier: string;
  usage: {
    invocations: number;
    errors: number;
    duration_ms: number;
  };
  included: {
    base_usd: number;
    invocations: number;
    max_functions: number;
    /** true = the plan stops serving at the quota instead of billing overage (the free plan). */
    hard_cap: boolean;
  };
  overage: {
    invocations: number;
    amount_usd: number;
  };
  total_usd: number;
  /** Daily series, oldest first. */
  series: ({
    /** UTC day, `YYYY-MM-DD`. */
    day: string;
    invocations: number;
    errors: number;
    duration_ms: number;
  })[];
};

export type ServerlessAvailability = {
  object: "serverless_availability";
  service: "kv" | "cron" | "db" | "functions";
  /** The UTC calendar month, `YYYY-MM`. It is the period that gets billed. */
  month: string;
  /**
   * The month's availability, 0–100, measured by a synthetic probe every 30 s that exercises the service (write and read, invoke, the scheduler firing on time). Announced maintenance windows are excluded. `null` with no measurement yet.
   */
  uptime_pct: number | null;
  downtime_seconds: number;
  measured_seconds: number;
  /** Seconds inside announced maintenance windows: neither up nor down. */
  excluded_seconds: number;
  /** Seconds without a probe sample. They do not count as downtime. */
  missing_seconds: number;
  incidents: ({
    start: string;
    end: string;
    seconds: number;
  })[];
  maintenance_windows: ({
    start: string;
    end: string;
  })[];
  days: ({
    /** UTC day, `YYYY-MM-DD`. */
    day: string;
    uptime_pct: number | null;
  })[];
};

export type RecipeSummary = {
  object: "recipe";
  name: string;
  description: string | null;
  latest_version: string;
  /** All published versions, oldest first. */
  versions: string[];
  created_at: string | null;
  updated_at: string | null;
};

export type RecipeList = {
  object: "list";
  data: RecipeSummary[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type RecipeManifest = {
  apiVersion: "recipe/v1";
  /** Slug, unique per account. Lowercase letters, digits and hyphens. */
  name: string;
  /** Semver. Published versions are immutable. */
  version: string;
  description?: string;
  requires?: {
    php?: string;
    wp?: string;
    /** Rejected with `recipe_requirements_unmet` if the plan has less. */
    memory_mb?: number;
  };
  /** Installed in order. Max 40. */
  plugins?: ({
    /** Directory slug on wordpress.org, or the directory the zip in `url` creates. */
    slug: string;
    /**
     * Pinned version. Without `url`, this exact version is installed; with `url`, it is what the site is expected to report.
     */
    version?: string;
    /** `https://` zip. Requires `sha256`; verified before anything is installed. Max 20 MB. */
    url?: string;
    /** Hex sha256 of the zip. Required with `url`. */
    sha256?: string;
    /** Default `true`. */
    activate?: boolean;
  })[];
  /**
   * `wp config set … --type=constant`. Platform constants (`DB_*`, `WP_HOME`, `WP_SITEURL`, paths) are refused.
   */
  constants?: Record<string, string | number | boolean>;
  /**
   * `wp option update … --format=json`. Any JSON value; no single quotes, semicolons or backslashes. Max 200.
   */
  options?: Record<string, unknown>;
  roles?: ({
    name: string;
    display?: string;
    caps?: string[];
  })[];
  /**
   * Constant names whose values **we** generate when applying (never in the manifest). Retrieve them once with `wordpress.recipes.secrets.claim` after the operation succeeds.
   */
  secrets?: string[];
  /** Gate. Any red check fails the operation with `recipe_verify_failed`. Max 10. */
  verify?: ({
    /** A WP-CLI line (same allowlist as `wordpress.wpcli.run`). Exit code 0 = green. */
    wp?: string;
    http?: {
      path: string;
      method?: "GET" | "POST" | "HEAD";
      body?: string;
      /** Expected HTTP status. Default 200. */
      expect?: number;
    };
  })[];
};

export type Recipe = RecipeSummary & {
  /** The version whose manifest is returned. */
  version: string;
  manifest: RecipeManifest;
};

export type RecipeSecrets = {
  object: "recipe_secrets";
  operation: string;
  recipe: string;
  version: string;
  /** Constant name → generated value. **Shown once**: this response deletes them server-side. */
  secrets: Record<string, string>;
};

export type Wordpress = {
  object: "wordpress";
  id: string;
  status: "active" | "pending" | "suspended" | "terminated" | "cancelled" | "fraud" | "unknown";
  /**
   * The site's actual state. Distinct from `status`, which is the **contract** state in billing: an `active` service can be `creating` for a few minutes after purchase.
   */
  state: "creating" | "running" | "stopped" | "suspended" | "terminated" | "unknown";
  /** The platform hostname the site was born with. Custom domains live under `/domains`. */
  hostname: string | null;
  /** What WordPress reports as `siteurl`. */
  site_url: string | null;
  admin_url: string | null;
  wordpress_version: string | null;
  php_version: string | null;
  /** Resources of the purchased plan. `null` until the site is provisioned. */
  plan: ({
    memory_mb: number | null;
    storage_gb: number | null;
    cpu_cores: number | null;
    php_workers: number | null;
    php_memory_limit_mb: number | null;
    monthly_visit_limit: number | null;
  }) | null;
  ssl_enabled: boolean | null;
  auto_update: ({
    /** `minor`, `major`, `none`, as configured. */
    core: string | null;
    plugins: boolean;
    themes: boolean;
  }) | null;
  cdn_enabled: boolean | null;
  backups: ({
    enabled: boolean;
    frequency: string | null;
    retention_days: number | null;
    last_backup_at: string | null;
  }) | null;
  /**
   * Read from the node. Only on `GET /v1/wordpress/{id}`; `null` in the list and when the node did not answer.
   */
  live: ({
    active_theme: string | null;
    database_version: string | null;
    debug_mode: boolean | null;
    uptime_seconds: number | null;
    cpu: {
      cores: number | null;
      usage_percent: number | null;
    };
    memory: {
      used_bytes: number | null;
      total_bytes: number | null;
    };
    disk: {
      used_bytes: number | null;
      total_bytes: number | null;
    };
  }) | null;
  created_at: string | null;
  /**
   * Which `/v1` endpoints respond for THIS site. A capability set to `false` returns `400 unsupported_for_product`; it is not a transient error and retrying does not help. `cloudflare` and `cdn` depend on the node the site lives on.
   */
  capabilities: Record<string, boolean>;
};

export type WordpressList = {
  object: "list";
  data: Wordpress[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type WordpressStatus = {
  object: "wordpress_status";
  /** The site's runtime state. */
  state: "running" | "stopped" | "unknown";
  /** WordPress finished its installation. */
  installed: boolean | null;
  database_ok: boolean | null;
  core_update_available: boolean | null;
  plugin_updates: number | null;
  theme_updates: number | null;
  /** When the health fields were measured. `null` = measured for this request. */
  checked_at: string | null;
  uptime_seconds: number | null;
  cpu: {
    cores: number | null;
    usage_percent: number | null;
  };
  memory: {
    used_bytes: number | null;
    total_bytes: number | null;
  };
  disk: {
    used_bytes: number | null;
    total_bytes: number | null;
  };
};

export type WordpressLogs = {
  object: "wordpress_logs";
  /**
   * `runtime` = the runtime log of the site (with timestamps). `error`/`access` = the web server logs, `server` = the web server's own log, `php` = the PHP error log.
   */
  type: "runtime" | "error" | "access" | "server" | "php";
  /** Oldest to newest. */
  lines: string[];
};

export type WordpressExtension = {
  object: "wordpress_extension";
  /** The slug, as WP-CLI names it. */
  name: string;
  /** `active`, `inactive`, `must-use`, `dropin`, `parent`… */
  status: string | null;
  version: string | null;
  update_available: boolean;
  update_version: string | null;
  auto_update: boolean | null;
};

export type WordpressExtensionList = {
  object: "list";
  data: WordpressExtension[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type WordpressExtensionSearchResult = {
  object: "wordpress_extension_search_result";
  slug: string;
  name: string;
  /** 0–100, as wordpress.org publishes it. */
  rating: number | null;
  ratings: number | null;
  active_installs: number | null;
  description: string | null;
  screenshot_url: string | null;
};

export type WordpressExtensionSearchList = {
  object: "list";
  data: WordpressExtensionSearchResult[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type WordpressCoreUpdates = {
  object: "wordpress_core_updates";
  available: boolean;
  versions: ({
    version: string;
    type: string | null;
  })[];
};

export type WordpressPhp = {
  object: "wordpress_php";
  version: string | null;
  memory_limit: string | null;
  upload_max_filesize: string | null;
  post_max_size: string | null;
  max_execution_time: string | null;
  max_input_vars: string | null;
  opcache_enabled: boolean | null;
};

export type WordpressBackup = {
  object: "wordpress_backup";
  id: string;
  /** `manual`, `daily`, `weekly`, `monthly`, `pre_upgrade`… */
  type: string | null;
  size_bytes: number | null;
  created_at: string | null;
  encrypted: boolean | null;
};

export type WordpressBackupList = {
  object: "list";
  data: WordpressBackup[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type WordpressBackupSettings = {
  object: "wordpress_backup_settings";
  enabled: boolean;
  frequency: string | null;
  retention_days: number | null;
  last_backup_at: string | null;
  /** What this site may be configured to. `null` if the node did not answer. */
  policy: ({
    allowed_frequencies: string[];
    min_retention_days: number | null;
    max_retention_days: number | null;
    max_manual_per_day: number | null;
  }) | null;
};

export type WordpressBackupDownload = {
  object: "wordpress_backup_download";
  /** A signed, temporary URL. Treat it as a secret. */
  url: string;
  expires_in_seconds: number | null;
};

export type WordpressStaging = {
  object: "wordpress_staging";
  /** Identifies the clone in `push` and `delete`. */
  name: string;
  url: string | null;
  state: "running" | "stopped" | "unknown";
};

export type WordpressStagingList = {
  object: "list";
  data: WordpressStaging[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type WordpressDomain = {
  object: "wordpress_domain";
  id: string;
  domain: string;
  primary: boolean;
  /** `letsencrypt` or `cf_origin_ca`. */
  ssl_type: string | null;
  verified: boolean | null;
  cloudflare: ({
    /** `pending`, `active`… as Cloudflare reports it. */
    status: string | null;
    ssl_status: string | null;
  }) | null;
  /** The apex points an A record at the node and redirects to www. */
  apex_direct: boolean;
  created_at: string | null;
};

export type WordpressDomainList = {
  object: "list";
  data: WordpressDomain[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type WordpressDomainAdded = {
  object: "wordpress_domain_added";
  domain: WordpressDomain;
  /** What to publish at your DNS provider. Empty when nothing is needed. */
  dns_records: ({
    type: string;
    name: string;
    value: string;
    /** `routing` or `verification`, when known. */
    purpose: string | null;
  })[];
  /**
   * The domain already resolves to your own Cloudflare zone. Cloudflare for SaaS cannot verify a hostname proxied by another Cloudflare zone: disable the proxy (grey cloud) for it.
   */
  cloudflare_fronted: boolean;
  /**
   * For providers that cannot CNAME the apex: point a single A record here and the apex redirects to www.
   */
  node_ip: string | null;
  message: string | null;
};

export type WordpressDomainVerification = {
  object: "wordpress_domain_verification";
  domain: string;
  verified: boolean;
  /** Why it does not verify, in prose. */
  reason: string | null;
  cloudflare: ({
    /** `pending`, `active`… as Cloudflare reports it. */
    status: string | null;
    ssl_status: string | null;
  }) | null;
};

export type WordpressCloudflare = {
  object: "wordpress_cloudflare";
  /** At least one of your own domains goes through Cloudflare for SaaS. */
  active: boolean;
  domains: ({
    id: string;
    domain: string;
    primary: boolean;
    ssl_type: string | null;
    status: string | null;
    ssl_status: string | null;
    /** The hostname we manage for you; its DNS is ours. */
    platform_hostname: boolean;
  })[];
};

export type WordpressCloudflareRecords = {
  object: "wordpress_cloudflare_records";
  domain: string;
  status: string | null;
  ssl_status: string | null;
  dns_records: ({
    type: string;
    name: string;
    value: string;
    /** `routing` or `verification`, when known. */
    purpose: string | null;
  })[];
  /** The `www.` companion of an apex domain. */
  www: ({
    status: string | null;
    ssl_status: string | null;
    dns_records: ({
      type: string;
      name: string;
      value: string;
      /** `routing` or `verification`, when known. */
      purpose: string | null;
    })[];
  }) | null;
  node_ip: string | null;
};

export type WordpressSecurity = {
  object: "wordpress_security";
  score: "green" | "yellow" | "red" | "unknown";
  /** `off`, `jetpack` or `on`. */
  xmlrpc_mode: string | null;
  login_protection: ({
    enabled: boolean;
    max_attempts: number | null;
    lockout_seconds: number | null;
    blocked_last_24h: number | null;
    active_lockouts: number | null;
  }) | null;
  /** `null` = never scanned. */
  malware_scan: ({
    last_scan_at: string | null;
    /** `null` = the last scan could not run. */
    clean: boolean | null;
    findings: ({
      /** `core` or `plugin:<slug>`. */
      target: string;
      /** `modified`, `missing`… */
      type: string;
      file: string;
      message: string | null;
    })[];
  }) | null;
};

export type WordpressBlockedIp = {
  object: "wordpress_blocked_ip";
  /** A hash of the IP: what `DELETE` takes. */
  id: string;
  ip: string | null;
  attempts: number | null;
  last_attempt_at: string | null;
};

export type WordpressBlockedIpList = {
  object: "list";
  data: WordpressBlockedIp[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type WordpressPagespeed = {
  object: "wordpress_pagespeed";
  mobile: ({
    /** 0–100 performance score. */
    score: number | null;
    lcp_ms: number | null;
    inp_ms: number | null;
    cls: number | null;
    error: string | null;
  }) | null;
  desktop: ({
    /** 0–100 performance score. */
    score: number | null;
    lcp_ms: number | null;
    inp_ms: number | null;
    cls: number | null;
    error: string | null;
  }) | null;
};

export type WordpressRecovery = {
  object: "wordpress_recovery";
  /** Current escalation level of auto-recovery. 0 = healthy. */
  level: number;
  consecutive_failures: number;
  /** Auto-recovery gave up and needs a human. */
  halted: boolean;
  halted_at: string | null;
  last_action_at: string | null;
  interventions: ({
    level: number | null;
    action: string | null;
    reason: string | null;
    success: boolean | null;
    at: string | null;
  })[];
};

export type WordpressCdn = {
  object: "wordpress_cdn";
  enabled: boolean;
  /** Base URL your media is served from when enabled. */
  url: string | null;
};

export type WordpressCronEvent = {
  object: "wordpress_cron_event";
  hook: string;
  next_run_at: string | null;
  /** `hourly`, `twicedaily`, `daily`… or `null` for one-off. */
  schedule: string | null;
  recurrence: string | null;
};

export type WordpressCronEventList = {
  object: "list";
  data: WordpressCronEvent[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type WordpressEmail = {
  object: "wordpress_email";
  /** How the site sends mail: `smtp`, `php_mail`, a plugin… */
  method: string | null;
  from: string | null;
  from_name: string | null;
  last_test: ({
    to: string | null;
    success: boolean | null;
    at: string | null;
  }) | null;
};

export type WordpressEmailLogEntry = {
  object: "wordpress_email_log_entry";
  to: string | null;
  subject: string | null;
  status: string | null;
  method: string | null;
  at: string | null;
};

export type WordpressEmailLogList = {
  object: "list";
  data: WordpressEmailLogEntry[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type WordpressAutologin = {
  object: "wordpress_autologin";
  /** Open it once. It logs you into wp-admin as the first administrator. */
  url: string;
  expires_in_seconds: number | null;
};

export type OrderableProduct = {
  object: "product";
  /** Stable slug. This is what `POST /v1/orders` takes; it never changes for a given product. */
  product: string;
  name: string;
  group: string;
  /**
   * Which `/v1` resource manages the service once active (`wordpress`, `vps`, `dbaas`, `dns`). `null` when it is only known once the service exists (see `family` in `GET /v1/services`).
   */
  family: string | null;
  description: string | null;
  currency: string;
  prices: ({
    /** `free` and `onetime` are not recurring. Check `prices` in the product for what is sold. */
    cycle: "monthly" | "quarterly" | "semiannually" | "annually" | "biennially" | "triennially" | "onetime" | "free";
    /** Recurring price for the cycle, in `currency`. */
    price: number;
    setup_fee: number;
  })[];
  options: ({
    /** Use it as the key in `options` when ordering. */
    id: number;
    name: string;
    type: "dropdown" | "radio" | "yesno" | "quantity";
    /** Only for `quantity`. */
    min: number | null;
    /** Only for `quantity`. `null` = no cap. */
    max: number | null;
    /**
     * For `dropdown`/`radio`: pass the chosen `id`. For `yesno`: pass 1 or 0. For `quantity`: pass the amount.
     */
    choices: ({
      id: number;
      name: string;
      /** Additional price per cycle, in `currency`. Cycles not listed are not sold with this choice. */
      prices: Record<string, number>;
    })[];
  })[];
  /** Whether `hostname` means something for this product, and what. */
  hostname: {
    accepted: boolean;
    description: string | null;
  };
};

export type OrderableProductList = {
  object: "list";
  data: OrderableProduct[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type PaymentMethod = {
  object: "payment_method";
  /** Pass it as `payment_method` when ordering. */
  id: string;
  name: string;
  /** Used when `payment_method` is omitted. */
  default: boolean;
};

export type PaymentMethodList = {
  object: "list";
  data: PaymentMethod[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type Order = {
  object: "order";
  id: string;
  /** WHMCS's human order number. */
  number: string;
  /**
   * `pending` = waiting for payment; `active` = accepted (services are provisioning or live); `cancelled`/`fraud` = it will never provision.
   */
  status: "pending" | "active" | "cancelled" | "fraud";
  amount: number;
  currency: string;
  promocode: string | null;
  payment_method: string | null;
  /** `null` when the order generated no invoice (free). */
  invoice: ({
    id: string;
    status: "unpaid" | "paid" | "cancelled" | "refunded" | "collections" | "draft" | "other";
    total: number;
    currency: string;
    /** Where a human can pay it. Only while `status` is `unpaid`. */
    payment_url: string | null;
  }) | null;
  services: ({
    id: string;
    product: string;
    product_name: string;
    status: string;
    hostname: string | null;
    cycle: string | null;
    amount: number;
  })[];
  created_at: string | null;
};

export type OrderList = {
  object: "list";
  data: Order[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CreateOrderRequest = {
  /** Slug from `GET /v1/orders/products`. */
  product: string;
  /** `free` and `onetime` are not recurring. Check `prices` in the product for what is sold. */
  cycle: "monthly" | "quarterly" | "semiannually" | "annually" | "biennially" | "triennially" | "onetime" | "free";
  /** For WordPress: the site name (becomes the subdomain). See `hostname` in the product. */
  hostname?: string;
  /**
   * Validated **before** the order is created: an invalid code is `invalid_promocode`, never an unexpected price.
   */
  promocode?: string;
  /** From `GET /v1/orders/payment-methods`. Defaults to the account default. */
  payment_method?: string;
  /**
   * Configurable options: `{ "<option id>": <choice id | quantity | 1/0> }`. See `options` in the product.
   */
  options?: Record<string, number>;
};

export type OrderCancellation = {
  object: "order_cancellation";
  order: string;
  /**
   * `order_cancelled`: it was still pending and is now void. `cancellation_requested`: WHMCS will terminate the services when `when` says so.
   */
  mode: "order_cancelled" | "cancellation_requested";
  when: "immediate" | "end_of_cycle";
  services: string[];
};

export type CancelOrderRequest = {
  /**
   * `end_of_cycle` (default) keeps the service until the paid period ends. `immediate` asks for termination now. Nothing is destroyed by this call itself: WHMCS runs it on its schedule.
   */
  when?: "immediate" | "end_of_cycle";
  reason?: string;
};

export type Webhook = {
  object: "webhook";
  id: string;
  url: string;
  events: string[];
  description: string | null;
  enabled: boolean;
  last_delivery_at: string | null;
  /** HTTP status of the last attempt, if any. */
  last_status: number | null;
  consecutive_failures: number;
  created_at: string | null;
  updated_at: string | null;
};

export type WebhookList = {
  object: "list";
  data: Webhook[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type WebhookWithSecret = Webhook & {
  /** Shown **only here**. Store it: it is what verifies `Truo-Signature`. */
  secret: string;
};

export type CreateWebhookRequest = {
  /** Must be `https` and reachable from the public internet (no private or loopback addresses). */
  url: string;
  events: ("operation.completed" | "service.active" | "service.suspended" | "service.terminated" | "deploy.build.failed" | "deploy.preview.ready" | "deploy.preview.failed" | "webhook.ping" | "*")[];
  description?: string;
};

export type UpdateWebhookRequest = {
  url?: string;
  events?: ("operation.completed" | "service.active" | "service.suspended" | "service.terminated" | "deploy.build.failed" | "deploy.preview.ready" | "deploy.preview.failed" | "webhook.ping" | "*")[];
  description?: string | null;
  /** Re-enabling resets `consecutive_failures`. */
  enabled?: boolean;
};

export type WebhookSecret = {
  object: "webhook_secret";
  webhook: string;
  secret: string;
};

export type WebhookDelivery = {
  object: "webhook_delivery";
  id: string;
  webhook: string;
  event_id: string;
  event_type: string;
  status: "pending" | "sending" | "delivered" | "failed";
  attempts: number;
  next_attempt_at: string | null;
  last_status: number | null;
  last_error: string | null;
  last_attempt_at: string | null;
  /** The exact body that was signed and sent: `{ id, object: "event", type, created_at, data }`. */
  payload?: unknown;
  created_at: string | null;
  delivered_at: string | null;
};

export type WebhookDeliveryList = {
  object: "list";
  data: WebhookDelivery[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

/** How many services of each kind the project has. */
export type ProjectSummary = {
  server: number;
  load_balancer: number;
  database: number;
  storage: number;
  deploy: number;
  other: number;
};

export type ProjectService = {
  object: "project_service";
  /**
   * The service id. Manage the service from its own family (`/v1/vps/{id}`, `/v1/load-balancers/{id}`...).
   */
  id: string;
  /**
   * What the service is inside the system: `server` (VPS), `load_balancer`, `database` (managed database), `storage` (Object Storage), `deploy` (Truo Deploy) or `other` (any other service the platform runs, such as Mail Gateway or serverless).
   */
  kind: "server" | "load_balancer" | "database" | "storage" | "deploy" | "other";
  /** The product's name in the catalog. */
  name: string | null;
  /** Domain or hostname of the service. */
  label: string | null;
  status: "provisioning" | "active" | "suspended" | "error" | "unknown";
  /** First public IPv4 of the service, if it has one. */
  public_ip: string | null;
  next_due_date: string | null;
};

export type Project = {
  object: "project";
  id: string;
  name: string;
  description: string | null;
  service_count: number;
  summary: ProjectSummary;
  services: ProjectService[];
  created_at: string | null;
  updated_at: string | null;
};

export type ProjectList = {
  object: "list";
  data: Project[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type ProjectServiceList = {
  object: "list";
  data: ProjectService[];
  has_more: boolean;
  /**
   * Pass it as `cursor` for the next page. It is **opaque**: do not build it, do not parse it, and do not store it across versions.
   */
  next_cursor: string | null;
};

export type CreateProject = {
  /** Unique in the account. Up to 60 characters. */
  name: string;
  /** Up to 280 characters. `null` or `""` clears it. */
  description?: string | null;
};

export type UpdateProject = {
  /** Unique in the account. Up to 60 characters. */
  name?: string;
  /** Up to 280 characters. `null` or `""` clears it. */
  description?: string | null;
};

/** Query parameters of `GET /v1/api-keys`. */
export type ApiKeysListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/audit-logs`. */
export type AuditLogsListQuery = {
  limit?: string;
  cursor?: string;
  status?: string;
  deniedOnly?: string;
};

/** Body of `POST /v1/caas/{id}/addons/{name}/connect`. */
export type CaasAddonsConnectBody = {
  stack: string;
  service: string;
  /** Default: the engine’s `default_variable`. */
  variable?: string;
  /** Default `URL`. */
  key?: "URL" | "HOST" | "PORT" | "USER" | "PASSWORD" | "DATABASE";
};

/** Body of `POST /v1/caas/{id}/addons`. */
export type CaasAddonsCreateBody = {
  name: string;
  engine: "postgresql" | "mysql" | "valkey";
  /** Default `local`. */
  mode?: "local" | "managed";
  /** `local` only. Default and minimum per engine: see the catalog. */
  memory_mb?: number;
  /** Required for `managed`. */
  dbaas_service_id?: string;
};

/** Query parameters of `DELETE /v1/caas/{id}/addons/{name}`. */
export type CaasAddonsDeleteQuery = {
  confirm: string;
};

/** Body of `PATCH /v1/caas/{id}/addons/{name}`. */
export type CaasAddonsUpdateBody = {
  memory_mb: number;
};

/** Body of `POST /v1/caas/{id}/apps`. */
export type CaasAppsCreateBody = {
  /** The app's display name. The backend derives an internal identifier from it. */
  name: string;
  /** Can be omitted and configured later, but an app without a source cannot be deployed. */
  source?: {
    type: "git" | "docker_image";
    /** The repository URL for `git`, the image reference for `docker_image`. */
    ref: string;
    /** `git` only. Defaults to `main`. */
    branch?: string;
  };
};

/** Query parameters of `GET /v1/caas/{id}/apps`. */
export type CaasAppsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/caas/{id}/builds`. */
export type CaasBuildsListQuery = {
  limit?: number;
};

/** Query parameters of `GET /v1/caas/{id}/builds/{number}/log`. */
export type CaasBuildsLogQuery = {
  offset?: number | null;
};

/** Body of `POST /v1/caas/{id}/domains`. */
export type CaasClusterDomainsCreateBody = {
  /**
   * It must already have a CNAME to the cluster hostname (`cluster.name` in `GET /v1/caas/{id}`); otherwise the request fails with `validation_failed` and nothing changes.
   */
  host: string;
};

/** Body of `PUT /v1/caas/{id}/configs/{name}`. */
export type CaasConfigsPutBody = {
  /** Text, up to 32 KB. Stored encrypted; never returned by any endpoint. */
  value: string;
};

/** Body of `POST /v1/caas/{id}/databases`. */
export type CaasDatabasesCreateBody = {
  engine: "postgres" | "mysql" | "mariadb" | "mongo" | "redis";
  name: string;
};

/** Query parameters of `GET /v1/caas/{id}/databases`. */
export type CaasDatabasesListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/caas/{id}/apps/{app_id}/deployments`. */
export type CaasDeploymentsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Body of `POST /v1/caas/{id}/apps/{app_id}/domains`. */
export type CaasDomainsCreateBody = {
  /**
   * It must resolve to the service's IP **before** you create it: the certificate is validated over HTTP, and without DNS pointed, issuance fails silently.
   */
  host: string;
};

/** Body of `PUT /v1/caas/{id}/apps/{app_id}/env`. */
export type CaasEnvReplaceBody = {
  /**
   * The **complete** set. Anything not listed here is deleted: sending `[]` leaves the app with no variables. Since `GET /env` returns no values, the whole set has to come from your side —your secrets manager or your configuration repository— which is how any declarative infrastructure works.
   */
  vars: ({
    key: string;
    /** Stored as-is. Never returned. */
    value: string;
  })[];
};

/** Query parameters of `GET /v1/caas`. */
export type CaasInstancesListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/caas/{id}/previews`. */
export type CaasPreviewsListQuery = {
  closed?: "true" | "false";
};

/** Body of `PUT /v1/caas/{id}/registries/{server}`. */
export type CaasRegistriesPutBody = {
  username: string;
  /** A password or, better, a read-only token. Stored encrypted; never returned. */
  password: string;
};

/** Body of `PUT /v1/caas/{id}/secrets/{name}`. */
export type CaasSecretsPutBody = {
  /** Text, up to 32 KB. Stored encrypted; never returned by any endpoint. */
  value: string;
};

/** Query parameters of `GET /v1/caas/{id}/stacks/{stack}/services/{service}/logs`. */
export type CaasStackServicesLogsQuery = {
  tail?: number;
  since?: string;
};

/** Body of `POST /v1/caas/{id}/stacks/{stack}/services/{service}/scale`. */
export type CaasStackServicesScaleBody = {
  /** 0 stops the service without removing it. At most 3: one per node. */
  replicas: number;
};

/** Body of `PUT /v1/caas/{id}/stacks/{stack}`. */
export type CaasStacksDeployBody = {
  /**
   * The docker-compose file, as text. The rules, checked before anything runs:
   * 
   * - Every service needs a `healthcheck`: it is what lets an update roll back on its own.
   * - No bind mounts or local volumes. State goes to a database or to S3; a node can be replaced at any time.
   * - Up to three replicas per service, at most one per node.
   * - Secrets and configs are referenced by name and must exist first (`PUT /v1/caas/{id}/secrets/{name}`).
   * - To publish a service, give it Traefik labels with a `Host()` rule on a domain of the cluster (`GET /v1/caas/{id}/domains`).
   * 
   * The platform adjusts some fields (placement, `start-first` updates) and lists what it changed in the operation `result.notes`.
   */
  compose: string;
};

/** Body of `POST /v1/caas/{id}/stacks/{stack}/rollback`. */
export type CaasStacksRollbackBody = {
  /**
   * The version to go back to. Without it, the most recent deployed version whose content differs from the current one.
   */
  version?: number;
};

/** Query parameters of `GET /v1/dbaas/{id}/backups`. */
export type DbaasBackupsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Body of `POST /v1/dbaas/{id}/databases`. */
export type DbaasDatabasesCreateBody = {
  name: string;
  /** MySQL only. Defaults to `utf8mb4`. */
  charset?: string;
  /** MySQL only. Defaults to `utf8mb4_unicode_ci`. */
  collation?: string;
  /** PostgreSQL only. The user that owns the database; defaults to the admin. */
  owner?: string;
};

/** Query parameters of `GET /v1/dbaas/{id}/databases`. */
export type DbaasDatabasesListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/dbaas`. */
export type DbaasInstancesListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/dbaas/{id}/logs`. */
export type DbaasLogsGetQuery = {
  lines?: string;
};

/** Body of `POST /v1/dbaas/{id}/users`. */
export type DbaasUsersCreateBody = {
  username: string;
  /**
   * Never stored or returned: if it is lost, change it with `POST /v1/dbaas/{id}/users/{username}/password`.
   */
  password: string;
  /** MySQL only. Defaults to `%` (any origin). */
  host?: string;
  /** Databases the user is granted permissions on. */
  databases?: string[];
  /**
   * MySQL: SQL privileges (`SELECT`, `INSERT`, …); defaults to `ALL` over `databases`. PostgreSQL: the first one is used as the role (`readwrite`, `readonly`). One word per element: compound privileges (`ALL PRIVILEGES`) are rejected because the value ends up inside a `GRANT` the engine builds by concatenation.
   */
  privileges?: string[];
};

/** Query parameters of `DELETE /v1/dbaas/{id}/users/{username}`. */
export type DbaasUsersDeleteQuery = {
  host?: string;
};

/** Query parameters of `GET /v1/dbaas/{id}/users`. */
export type DbaasUsersListQuery = {
  limit?: string;
  cursor?: string;
};

/** Body of `POST /v1/dbaas/{id}/users/{username}/password`. */
export type DbaasUsersSetPasswordBody = {
  password: string;
};

/** Query parameters of `GET /v1/dns/zones/{zone}/records`. */
export type DnsRecordsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Body of `PATCH /v1/dns/zones/{zone}/records`. */
export type DnsRecordsPatchBody = {
  records: ({
    name: string;
    /** The `SOA` and the delegation `NS` are managed by the platform and cannot be edited. */
    type: "A" | "AAAA" | "CNAME" | "MX" | "TXT" | "NS" | "SRV" | "CAA" | "PTR";
    /** Seconds, 60–604800. Defaults to 3600. */
    ttl?: number;
    /** An empty list = delete the RRset. */
    values: string[];
  })[];
};

/** Body of `PUT /v1/dns/zones/{zone}/records/{name}/{type}`. */
export type DnsRecordsPutBody = {
  /** Seconds, 60–604800. Defaults to 3600. */
  ttl?: number;
  /**
   * Replaces the **entire** RRset. Values not listed here are deleted: to add one, read the RRset, append it to the list, and send the full list.
   */
  values: string[];
};

/** Query parameters of `GET /v1/dns/zones`. */
export type DnsZonesListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/images/origins`. */
export type ImagesOriginsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/images/usage`. */
export type ImagesUsageGetQuery = {
  period?: string;
  days?: string;
};

/** Body of `POST /v1/load-balancers/{id}/backends`. */
export type LbBackendsCreateBody = {
  /** The name of an existing listener. */
  listener: string;
  ip: string;
  port: number;
  weight?: number;
};

/** Query parameters of `GET /v1/load-balancers`. */
export type LbInstancesListQuery = {
  limit?: string;
  cursor?: string;
};

/** Body of `PUT /v1/load-balancers/{id}/listeners`. */
export type LbListenersReplaceBody = {
  /**
   * The **complete** set. Anything not listed here is deleted, including its backends; sending `[]` leaves the balancer with nothing listening. Names and ports are unique within the set.
   */
  listeners: ({
    /** Identifies the listener within the service. Unique. */
    name: string;
    /**
     * `tcp` balances at the connection level and works for any protocol. `http` understands the request and is what enables routing by domain.
     */
    protocol: "http" | "tcp";
    /** The entry port. Unique within the service. */
    port: number;
    /** Defaults to `none`. */
    tls?: "none" | "passthrough" | "terminate";
    domain?: string;
    /** Defaults to `roundrobin`. */
    algorithm?: "roundrobin" | "leastconn" | "source";
    health_check?: {
      /** Defaults to `tcp`. */
      type?: "tcp" | "http" | "https";
      /** Required when `http` or `https`. */
      path?: string;
      /** How often each backend is probed. Defaults to 2000. */
      interval_ms?: number;
      /** HTTP status the probe must get (`http`/`https`). Default: any 2xx/3xx. */
      expect_status?: number;
      /** Text that must appear in the body (`http`/`https`). ASCII, one line. */
      expect_body?: string;
      /** Consecutive passing probes before a backend is back in rotation. Defaults to 2. */
      healthy_threshold?: number;
      /** Consecutive failing probes before a backend leaves rotation. Defaults to 3. */
      unhealthy_threshold?: number;
    };
    /**
     * Send the PROXY protocol v2 header to the backends (they see the real client IP). Defaults to `false`. The backends must expect it, or every connection fails.
     */
    proxy_protocol?: boolean;
    /** CIDR ranges allowed to connect (e.g. the ranges of your CDN). Omitted = any source. */
    allowed_sources?: string[];
    /**
     * HTTP mode only: add `X-Forwarded-For`, `X-Forwarded-Proto` and `X-Forwarded-Port` to each request. Defaults to `true`.
     */
    forwarded_headers?: boolean;
    /**
     * Answer plain HTTP on port 80 with a 301 to this listener. Requires `tls` `terminate` or `passthrough` and a port other than 80; only one listener per balancer, and no listener may use port 80. It does not count against the listener limit of your plan. Defaults to `false`.
     */
    redirect_http?: boolean;
    /**
     * Pin each visitor to one backend with a cookie the balancer sets. HTTP mode only (`protocol: http`, `tls` other than `passthrough`). For affinity by origin IP use `algorithm: source`.
     */
    sticky_sessions?: {
      type: "cookie";
      /** Defaults to `TRUOLB`. */
      cookie_name?: string;
    };
    /** A listener without backends is not representable: at least one. */
    backends: ({
      /** IP or hostname. */
      ip: string;
      port: number;
      weight?: number;
    })[];
  })[];
};

/** Query parameters of `GET /v1/load-balancers/{id}/stats/history`. */
export type LbStatsHistoryQuery = {
  range?: "1h" | "6h" | "24h" | "7d" | "14d";
};

/** Body of `POST /v1/mail-gateway/domains`. */
export type MailgatewayDomainsCreateBody = {
  /**
   * The sending domain. Normalized to lowercase. You must be able to edit its DNS: the creation call returns the records to publish.
   */
  domain: string;
};

/** Query parameters of `GET /v1/mail-gateway/domains`. */
export type MailgatewayDomainsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/mail-gateway/keys`. */
export type MailgatewayKeysListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/mail-gateway/messages`. */
export type MailgatewayMessagesListQuery = {
  limit?: string;
  cursor?: string;
  recipient?: string;
  days?: string;
};

/** Query parameters of `GET /v1/mail-gateway/metrics`. */
export type MailgatewayMetricsGetQuery = {
  range?: "7d" | "30d" | "90d";
};

/** Body of `POST /v1/object-storage/buckets`. */
export type ObjectstorageBucketsCreateBody = {
  name: string;
  /** Defaults to `private`. */
  access?: "private" | "public";
};

/** Query parameters of `DELETE /v1/object-storage/buckets/{bucket}`. */
export type ObjectstorageBucketsDeleteQuery = {
  purge?: "true" | "false";
};

/** Query parameters of `GET /v1/object-storage/buckets`. */
export type ObjectstorageBucketsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/object-storage/buckets/{bucket}/metrics`. */
export type ObjectstorageBucketsMetricsQuery = {
  range?: "7d" | "30d" | "90d";
};

/** Body of `POST /v1/object-storage/buckets/{bucket}/purge`. */
export type ObjectstorageBucketsPurgeBody = {
  /** Object keys, relative to the bucket. Up to 500. */
  keys?: string[];
  /** Everything under this prefix. Empty or omitted (without `keys`) = the whole bucket. */
  prefix?: string;
};

/** Body of `PATCH /v1/object-storage/buckets/{bucket}`. */
export type ObjectstorageBucketsUpdateBody = {
  /**
   * `public` publishes the bucket at a read-only URL (`public_url`). `private` withdraws it: objects remain accessible with a key or a presigned URL.
   */
  access?: "private" | "public";
  /** Cache what `public_url` serves at the edge. */
  cdn?: boolean;
  cache_policy?: StorageBucketCachePolicy & Record<string, unknown> | null;
};

/** Body of `POST /v1/object-storage/keys`. */
export type ObjectstorageKeysCreateBody = {
  /** To recognize it later. It has no effect on permissions. */
  name: string;
  /**
   * A bucket name to limit the key to, or `*` (the default) for all. One key per bucket is what keeps losing one from compromising the rest.
   */
  scope?: string;
  /** Defaults to `readwrite`. */
  permission?: "read" | "readwrite" | "full";
};

/** Query parameters of `GET /v1/object-storage/keys`. */
export type ObjectstorageKeysListQuery = {
  limit?: string;
  cursor?: string;
};

/** Body of `POST /v1/object-storage/buckets/{bucket}/objects/delete`. */
export type ObjectstorageObjectsDeleteBody = {
  /** Keys relative to the bucket. A key that does not exist is not an error: it is not counted. */
  keys: string[];
};

/** Query parameters of `GET /v1/object-storage/buckets/{bucket}/objects`. */
export type ObjectstorageObjectsListQuery = {
  prefix?: string;
  cursor?: string;
};

/** Body of `POST /v1/object-storage/buckets/{bucket}/presign`. */
export type ObjectstorageObjectsPresignBody = {
  /** The key, relative to the bucket. */
  key: string;
  /**
   * What the URL enables: `GET` downloads, `PUT` uploads. Defaults to `GET`. Signing a `PUT` requires `objectstorage:write`.
   */
  method?: "GET" | "PUT";
  /** Validity in seconds, 1–604800 (7 days). Defaults to 900. */
  expires_in?: number;
};

/** Query parameters of `GET /v1/operations`. */
export type OperationsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/orders`. */
export type OrdersListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/orders/products`. */
export type OrdersProductsListQuery = {
  limit?: string;
  cursor?: string;
  family?: string;
};

/** Query parameters of `GET /v1/projects`. */
export type ProjectsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/projects/unassigned`. */
export type ProjectsUnassignedListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/serverless/cron/availability`. */
export type ServerlessCronAvailabilityGetQuery = {
  month?: string;
};

/** Query parameters of `GET /v1/serverless/cron/usage`. */
export type ServerlessCronUsageGetQuery = {
  period?: string;
  days?: string;
};

/** Query parameters of `GET /v1/serverless/db/availability`. */
export type ServerlessDbAvailabilityGetQuery = {
  month?: string;
};

/** Query parameters of `GET /v1/serverless/db/usage`. */
export type ServerlessDbUsageGetQuery = {
  period?: string;
  days?: string;
};

/** Query parameters of `GET /v1/serverless/functions/availability`. */
export type ServerlessFunctionsAvailabilityGetQuery = {
  month?: string;
};

/** Query parameters of `GET /v1/serverless/functions/usage`. */
export type ServerlessFunctionsUsageGetQuery = {
  period?: string;
  days?: string;
};

/** Query parameters of `GET /v1/serverless/kv/availability`. */
export type ServerlessKvAvailabilityGetQuery = {
  month?: string;
};

/** Query parameters of `GET /v1/serverless/kv/usage`. */
export type ServerlessKvUsageGetQuery = {
  period?: string;
  days?: string;
};

/** Query parameters of `GET /v1/services`. */
export type ServicesListQuery = {
  limit?: string;
  cursor?: string;
  family?: "vps" | "dns" | "dbaas" | "caas" | "lb" | "objectstorage" | "mailgateway" | "images" | "serverless" | "wordpress" | "other";
};

/** Body of `POST /v1/vps/{id}/backups`. */
export type VpsBackupsCreateBody = {
  compress?: "zstd" | "gzip" | "lzo" | "none";
  /** `snapshot` does not interrupt the service. `stop` powers off the VM during the backup. */
  mode?: "snapshot" | "suspend" | "stop";
  storage?: string;
};

/** Query parameters of `GET /v1/vps/{id}/backups`. */
export type VpsBackupsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Body of `POST /v1/vps/{id}/console`. */
export type VpsConsoleCreateBody = {
  type?: "vnc" | "spice";
};

/** Query parameters of `GET /v1/vps/{id}/ips`. */
export type VpsIpsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/vps`. */
export type VpsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/vps/{id}/metrics`. */
export type VpsMetricsListQuery = {
  timeframe?: "hour" | "day" | "week" | "month" | "year";
};

/** Body of `POST /v1/vps/{id}/power`. */
export type VpsPowerBody = {
  /**
   * `shutdown` asks the operating system for an orderly shutdown and falls back to a hard cut if it does not respond. `stop` cuts power immediately: it can corrupt the filesystem.
   */
  action: "start" | "stop" | "shutdown" | "reboot";
};

/** Body of `POST /v1/vps/{id}/reinstall`. */
export type VpsReinstallBody = {
  /** An `id` from `GET /v1/vps/{id}/templates`. */
  template: string;
  /**
   * The new system's root password. Never stored or returned: if it is lost, the only way out is another reinstall.
   */
  root_password: string;
};

/** Query parameters of `GET /v1/vps/{id}/templates`. */
export type VpsTemplatesListQuery = {
  limit?: string;
  cursor?: string;
};

/** Body of `PATCH /v1/vps/{id}`. */
export type VpsUpdateBody = {
  /** A plain label or an FQDN. The backend validates the format. */
  hostname: string;
};

/** Query parameters of `GET /v1/webhooks/{id}/deliveries`. */
export type WebhooksDeliveriesListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/webhooks`. */
export type WebhooksListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/wordpress/{id}/backups`. */
export type WordpressBackupsListQuery = {
  limit?: string;
  cursor?: string;
};

/** Body of `PUT /v1/wordpress/{id}/backups/settings`. */
export type WordpressBackupsSettingsUpdateBody = {
  enabled: boolean;
  frequency: "daily" | "weekly" | "monthly";
  /** Clamped by the node to its allowed range (see `policy`). */
  retention_days: number;
};

/** Query parameters of `POST /v1/wordpress/{id}/cache/flush`. */
export type WordpressCacheFlushQuery = {
  staging?: string;
};

/** Query parameters of `GET /v1/wordpress/{id}/cloudflare/records`. */
export type WordpressCloudflareRecordsGetQuery = {
  domain: string;
};

/** Query parameters of `GET /v1/wordpress/{id}/cron`. */
export type WordpressCronListQuery = {
  limit?: string;
  cursor?: string;
};

/** Body of `POST /v1/wordpress/{id}/domains`. */
export type WordpressDomainsAddBody = {
  domain: string;
  /**
   * Skip the DNS pre-flight. By default the request fails with `validation_failed` if the domain does not point here yet; with `force` it is added and you configure DNS afterwards.
   */
  force?: boolean;
};

/** Query parameters of `GET /v1/wordpress/{id}/email/log`. */
export type WordpressEmailLogQuery = {
  limit?: string;
  cursor?: string;
};

/** Body of `POST /v1/wordpress/{id}/email/test`. */
export type WordpressEmailTestBody = {
  to: string;
};

/** Query parameters of `GET /v1/wordpress`. */
export type WordpressListQuery = {
  limit?: string;
  cursor?: string;
};

/** Query parameters of `GET /v1/wordpress/{id}/logs`. */
export type WordpressLogsGetQuery = {
  staging?: string;
  type?: "runtime" | "error" | "access" | "server" | "php";
  lines?: string;
};

/** Query parameters of `GET /v1/wordpress/{id}/monitoring/recovery`. */
export type WordpressMonitoringRecoveryQuery = {
  days?: string;
};

/** Body of `PATCH /v1/wordpress/{id}/php`. */
export type WordpressPhpUpdateBody = {
  memory_limit?: string;
  upload_max_filesize?: string;
  post_max_size?: string;
  max_execution_time?: string;
  max_input_vars?: string;
};

/** Body of `POST /v1/wordpress/{id}/php/version`. */
export type WordpressPhpVersionSetBody = {
  version: "8.1" | "8.2" | "8.3";
};

/** Query parameters of `POST /v1/wordpress/{id}/plugins/{slug}/activate`. */
export type WordpressPluginsActivateQuery = {
  staging?: string;
};

/** Query parameters of `POST /v1/wordpress/{id}/plugins/{slug}/deactivate`. */
export type WordpressPluginsDeactivateQuery = {
  staging?: string;
};

/** Body of `POST /v1/wordpress/{id}/plugins`. */
export type WordpressPluginsInstallBody = {
  /** A wordpress.org slug, or an `https://` URL to a zip. */
  slug: string;
  /** Plugins default to `true`; themes to `false`. */
  activate?: boolean;
};

/** Query parameters of `GET /v1/wordpress/{id}/plugins`. */
export type WordpressPluginsListQuery = {
  limit?: string;
  cursor?: string;
  staging?: string;
};

/** Query parameters of `GET /v1/wordpress/{id}/plugins/search`. */
export type WordpressPluginsSearchQuery = {
  q: string;
};

/** Query parameters of `POST /v1/wordpress/{id}/plugins/{slug}/update`. */
export type WordpressPluginsUpdateQuery = {
  staging?: string;
};

/** Body of `POST /v1/wordpress/{id}/recipes/apply`. */
export type WordpressRecipesApplyBody = {
  name: string;
  /** Default: the latest published version. */
  version?: string;
  /**
   * Take a backup before changing anything. Default `true`. It counts against the daily manual-backup allowance.
   */
  backup?: boolean;
};

/** Query parameters of `GET /v1/wordpress/recipes/{name}`. */
export type WordpressRecipesGetQuery = {
  version?: string;
};

/** Body of `POST /v1/wordpress/{id}/recipes/secrets`. */
export type WordpressRecipesSecretsClaimBody = {
  /** The `wordpress.recipes.apply` operation. */
  operation: string;
};

/** Body of `POST /v1/wordpress/{id}/staging`. */
export type WordpressStagingCreateBody = {
  /** Defaults to `staging`. A site can have several clones. */
  name?: string;
};

/** Body of `POST /v1/wordpress/{id}/staging/{name}/push`. */
export type WordpressStagingPushBody = {
  /** Copy the database. Defaults to `true`. */
  database?: boolean;
  /** Copy the files. Defaults to `true`. */
  files?: boolean;
};

/** Query parameters of `GET /v1/wordpress/{id}/status`. */
export type WordpressStatusQuery = {
  staging?: string;
};

/** Query parameters of `POST /v1/wordpress/{id}/themes/{slug}/activate`. */
export type WordpressThemesActivateQuery = {
  staging?: string;
};

/** Body of `POST /v1/wordpress/{id}/themes`. */
export type WordpressThemesInstallBody = {
  /** A wordpress.org slug, or an `https://` URL to a zip. */
  slug: string;
  /** Plugins default to `true`; themes to `false`. */
  activate?: boolean;
};

/** Query parameters of `GET /v1/wordpress/{id}/themes`. */
export type WordpressThemesListQuery = {
  limit?: string;
  cursor?: string;
  staging?: string;
};

/** Query parameters of `GET /v1/wordpress/{id}/themes/search`. */
export type WordpressThemesSearchQuery = {
  q: string;
};

/** Body of `POST /v1/wordpress/{id}/wp-cli`. */
export type WordpressWpcliRunBody = {
  /**
   * The WP-CLI subcommand, without the leading `wp`. Allowed: cache, cap, comment, config, core, cron, db, language, maintenance-mode, media, menu, option, plugin, post, redis, rewrite, role, search-replace, sidebar, taxonomy, term, theme, transient, user, widget.
   */
  command: string;
  /** Extra arguments, one per element. Quoted for you. */
  args?: string[];
};

/** Query parameters of `POST /v1/wordpress/{id}/wp-cli`. */
export type WordpressWpcliRunQuery = {
  staging?: string;
};
