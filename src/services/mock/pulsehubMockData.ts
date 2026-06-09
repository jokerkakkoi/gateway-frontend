import type { Capability, CapabilitySeedRow, DashboardEvent, DashboardSnapshot, EventSeedRow } from "../../types";

export const capabilitySeed: CapabilitySeedRow[] = [
  ["user-query", "用户查询", "用户相关", "GET /api/v1/users", "online", 28, 10, 5],
  ["user-create", "用户创建", "用户相关", "POST /api/v1/users", "online", 36, 30, 18],
  ["user-update", "用户更新", "用户相关", "PUT /api/v1/users", "online", 31, 30, 32],
  ["avatar-upload", "用户头像上传", "用户相关", "POST /api/v1/users/avatar", "delayed", 812, 60, 146],
  ["order-create", "订单创建", "订单相关", "POST /api/v1/orders", "online", 45, 10, 12],
  ["order-query", "订单查询", "订单相关", "GET /api/v1/orders", "online", 32, 15, 9],
  ["order-cancel", "订单取消", "订单相关", "POST /api/v1/orders/cancel", "delayed", 654, 30, 70],
  ["order-export", "订单导出", "订单相关", "GET /api/v1/orders/export", "online", 120, 300, 135],
  ["pay-create", "支付创建", "支付相关", "POST /api/v1/payments", "online", 48, 10, 6],
  ["pay-query", "支付查询", "支付相关", "GET /api/v1/payments", "online", 37, 10, 8],
  ["pay-callback", "支付回调接收", "支付相关", "POST /api/v1/pay/callback", "offline", null, 5, 178],
  ["refund-process", "退款处理", "支付相关", "POST /api/v1/refunds", "online", 71, 20, 19],
  ["product-query", "商品查询", "商品相关", "GET /api/v1/products", "online", 26, 10, 4],
  ["product-detail", "商品详情", "商品相关", "GET /api/v1/products/{id}", "delayed", 503, 15, 38],
  ["product-search", "商品搜索", "商品相关", "GET /api/v1/products/search", "online", 68, 20, 16],
  ["inventory-query", "库存查询", "库存相关", "GET /api/v1/inventory", "online", 34, 10, 7],
  ["inventory-deduct", "库存扣减", "库存相关", "POST /api/v1/inventory/deduct", "online", 42, 10, 13],
  ["inventory-hold", "库存预占", "库存相关", "POST /api/v1/inventory/hold", "delayed", 612, 30, 68],
  ["inventory-release", "库存释放", "库存相关", "POST /api/v1/inventory/release", "online", 49, 30, 21],
  ["logistics-track", "物流轨迹查询", "物流相关", "GET /api/v1/logistics/track", "online", 83, 60, 33],
  ["notify-sms", "短信发送", "通知相关", "POST /api/v1/sms/send", "offline", null, 120, 394],
  ["notify-email", "邮件发送", "通知相关", "POST /api/v1/email/send", "online", 95, 60, 43],
  ["config-center", "配置中心读取", "配置中心", "GET /api/v1/configs", "online", 22, 30, 14],
  ["third-auth", "第三方授权", "第三方集成", "POST /api/v1/oauth/token", "online", 138, 180, 88],
];

export const eventSeed: EventSeedRow[] = [
  ["恢复", "支付回调接收", "POST /api/v1/pay/callback", "响应正常 (45ms)", "online", 8],
  ["恢复", "商品详情", "GET /api/v1/products/{id}", "延迟恢复 (120ms)", "online", 24],
  ["延迟", "订单取消", "POST /api/v1/orders/cancel", "延迟升高 (654ms)", "delayed", 32],
  ["恢复", "库存预占", "POST /api/v1/inventory/hold", "延迟恢复 (210ms)", "online", 48],
  ["离线", "支付回调接收", "POST /api/v1/pay/callback", "连接超时", "offline", 67],
  ["延迟", "用户头像上传", "POST /api/v1/users/avatar", "延迟升高 (812ms)", "delayed", 78],
  ["恢复", "商品搜索", "GET /api/v1/products/search", "响应正常 (68ms)", "online", 93],
  ["延迟", "库存扣减", "POST /api/v1/inventory/deduct", "延迟升高 (420ms)", "delayed", 110],
  ["恢复", "物流轨迹查询", "GET /api/v1/logistics/track", "响应正常 (83ms)", "online", 128],
  ["离线", "短信发送", "POST /api/v1/sms/send", "HTTP 503", "offline", 154],
];

export function createInitialSnapshot(now: Date = new Date()): DashboardSnapshot {
  return {
    lastSyncAt: now,
    capabilities: capabilitySeed.map((item) => toCapability(item, now)),
    events: eventSeed.map((item, index) => toEvent(item, now, index)),
  };
}

export function refreshSnapshot(snapshot: DashboardSnapshot, now: Date = new Date()): DashboardSnapshot {
  const nextCapabilities = snapshot.capabilities.map((capability, index) => {
    const lastChecked = new Date(capability.lastCheckedAt);
    const ageSec = Math.round((now.getTime() - lastChecked.getTime()) / 1000);

    if (ageSec < capability.checkIntervalSec) {
      return capability;
    }

    const latencyBump = ((index % 5) - 2) * 7;
    const nextLatency =
      capability.latencyMs == null
        ? null
        : Math.max(18, capability.latencyMs + latencyBump);

    return {
      ...capability,
      latencyMs: nextLatency,
      lastCheckedAt: now.toISOString(),
    };
  });

  return {
    lastSyncAt: now,
    capabilities: nextCapabilities,
    events: snapshot.events,
  };
}

function toCapability(item: CapabilitySeedRow, now: Date): Capability {
  const [
    id,
    name,
    category,
    endpoint,
    status,
    latencyMs,
    checkIntervalSec,
    ageSec,
  ] = item;

  return {
    id,
    name,
    category,
    endpoint,
    status,
    latencyMs,
    checkIntervalSec,
    lastCheckedAt: new Date(now.getTime() - ageSec * 1000).toISOString(),
  };
}

function toEvent(item: EventSeedRow, now: Date, index: number): DashboardEvent {
  const [type, capabilityName, endpoint, message, status, ageSec] = item;

  return {
    id: `${capabilityName}-${index}`,
    type,
    capabilityName,
    endpoint,
    message,
    status,
    occurredAt: new Date(now.getTime() - ageSec * 1000).toISOString(),
  };
}
