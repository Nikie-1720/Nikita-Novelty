"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  QrCode,
  RefreshCw,
  Send,
  Webhook,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatIstDateTime } from "@/lib/timezone";
import {
  buildWhatsAppClickToChatUrl,
  formatWhatsAppDisplay,
} from "@/lib/whatsapp-links";

interface WhatsAppNotificationRow {
  id: string;
  orderId: string | null;
  orderNumber: string | null;
  eventType: string;
  recipient: string;
  templateName: string | null;
  status: string;
  externalMessageId: string | null;
  payload: Record<string, unknown>;
  lastError: string | null;
  createdAt: Date | string;
}

interface WhatsAppConversationRow {
  id: string;
  waPhone: string;
  profileName: string | null;
  lastInboundAt: Date | string | null;
  serviceWindowExpiresAt: Date | string | null;
  serviceWindowActive: boolean;
  status: string;
  lastMessagePreview: string | null;
  updatedAt: Date | string;
}

interface WhatsAppConsoleProps {
  initialData: {
    brandName: string;
    connectedNumber: string | null;
    dispatchMode: "INNGEST" | "INLINE_FALLBACK";
    cloudApi: {
      isConfigured: boolean;
      hasPhoneNumberId: boolean;
      hasBusinessAccountId: boolean;
      hasAccessToken: boolean;
      hasWebhookVerifyToken: boolean;
      hasAppSecret: boolean;
    };
    counts: {
      total: number;
      queued: number;
      sent: number;
      failed: number;
    };
    notifications: WhatsAppNotificationRow[];
    conversations: WhatsAppConversationRow[];
  };
  canConfigure: boolean;
  canOperateOrders: boolean;
}

export function WhatsAppConsole({
  initialData,
  canConfigure,
  canOperateOrders,
}: WhatsAppConsoleProps) {
  const router = useRouter();
  const [phoneInput, setPhoneInput] = React.useState(
    initialData.connectedNumber ?? ""
  );
  const [testTargetPhone, setTestTargetPhone] = React.useState(
    initialData.connectedNumber ?? "918452831800"
  );
  const [testMessageText, setTestMessageText] = React.useState(
    "Hello from Nikita Novelty, thank you for reaching out on WhatsApp!"
  );
  const [savingNumber, setSavingNumber] = React.useState(false);
  const [runningAction, setRunningAction] = React.useState<string | null>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [storeQrDataUrl, setStoreQrDataUrl] = React.useState<string | null>(
    null
  );
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const clickToChatUrl = initialData.connectedNumber
    ? buildWhatsAppClickToChatUrl({
        businessPhone: initialData.connectedNumber,
        message: `Hello ${initialData.brandName}, I would like to enquire about an order or product.`,
      })
    : null;

  const directSendPreviewUrl = buildWhatsAppClickToChatUrl({
    businessPhone: testTargetPhone,
    message: testMessageText,
  });

  React.useEffect(() => {
    if (!clickToChatUrl) {
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(clickToChatUrl, {
      width: 180,
      margin: 1,
      color: { dark: "#111111", light: "#FFFFFF" },
    })
      .then((url) => {
        if (!cancelled) setStoreQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setStoreQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [clickToChatUrl]);

  const copyMessageText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      setFeedback({
        type: "error",
        text: "Could not access clipboard. Use 'Send on WhatsApp' instead.",
      });
    }
  };

  const handleSaveNumber = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNumber(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/v1/admin/whatsapp", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsappNumber: phoneInput }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { whatsappNumber: string | null };
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Failed to update WhatsApp number.",
        });
        return;
      }
      const saved = json.data?.whatsappNumber ?? null;
      setPhoneInput(saved ?? "");
      if (saved) setTestTargetPhone(saved);
      setFeedback({
        type: "success",
        text: saved
          ? `Connected WhatsApp number updated to ${formatWhatsAppDisplay(saved)} (${saved}).`
          : "WhatsApp number cleared.",
      });
      router.refresh();
    } finally {
      setSavingNumber(false);
    }
  };

  const runAction = async (
    actionKey: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    setRunningAction(actionKey);
    setFeedback(null);
    try {
      const res = await fetch("/api/v1/admin/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { messageId?: string; normalizedPhone?: string };
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "WhatsApp test action failed.",
        });
        return;
      }
      setFeedback({
        type: "success",
        text: json.data?.messageId
          ? `${successMsg} (Message ID: ${json.data.messageId})`
          : successMsg,
      });
      router.refresh();
    } finally {
      setRunningAction(null);
    }
  };

  return (
    <div className="space-y-6">
      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-md border px-4 py-3 text-xs ${
            feedback.type === "success"
              ? "border-success/30 bg-success/10 text-success"
              : "border-danger/30 bg-danger/10 text-danger"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Top Status Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-md border border-hairline bg-canvas p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Storefront Concierge
            </span>
            <Badge variant={initialData.connectedNumber ? "default" : "outline"}>
              {initialData.connectedNumber ? "Connected" : "Not Connected"}
            </Badge>
          </div>
          <p className="font-editorial text-xl font-medium text-ink">
            {formatWhatsAppDisplay(initialData.connectedNumber)}
          </p>
          <p className="text-xs text-ink-secondary">
            Powers floating chat button, product enquiry links, contact page, and
            footer links.
          </p>
        </div>

        <div className="rounded-md border border-hairline bg-canvas p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Automation Runner
            </span>
            <Badge variant="default">
              {initialData.dispatchMode === "INNGEST"
                ? "Inngest Active"
                : "Inline Auto-Run"}
            </Badge>
          </div>
          <p className="text-sm font-semibold text-ink tabular-nums">
            {initialData.counts.total} WhatsApp logs ({initialData.counts.sent} sent ·{" "}
            {initialData.counts.queued} queued)
          </p>
          <p className="text-xs text-ink-secondary">
            Automatically triggers on COD confirmation, Razorpay verification,
            dispatch, delivery, and cancellation.
          </p>
        </div>

        <div className="rounded-md border border-hairline bg-canvas p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Dispatch Mode
            </span>
            <Badge variant="default">
              {initialData.cloudApi.isConfigured
                ? "Cloud API + Direct Web"
                : "Direct WhatsApp Web"}
            </Badge>
          </div>
          <p className="text-xs text-ink-secondary leading-relaxed">
            {initialData.cloudApi.isConfigured
              ? "Meta Cloud API and 1-click Direct WhatsApp Web dispatch are both active."
              : "Works without any Meta Cloud API setup: itemised order bills prepare automatically for 1-click WhatsApp Web sending, QR chat, and status tracking."}
          </p>
        </div>
      </div>

      {/* Number Connection + Live Verification */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-md border border-hairline bg-canvas p-6 space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-champagne" />
              <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink">
                Connected WhatsApp Number
              </h2>
            </div>
            {clickToChatUrl ? (
              <a
                href={clickToChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink underline underline-offset-4 hover:text-champagne"
              >
                Open wa.me Chat
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>

          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-12">
            <form onSubmit={handleSaveNumber} className="space-y-4 sm:col-span-8">
              <div className="space-y-1.5">
                <Label htmlFor="wa-connected-number">
                  Business / Concierge Mobile Number
                </Label>
                <Input
                  id="wa-connected-number"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="8452831800 or 918452831800"
                  disabled={!canConfigure}
                />
                <p className="text-[11px] text-ink-muted">
                  10-digit Indian numbers normalize automatically with country code{" "}
                  <code>91</code>.
                </p>
              </div>
              {canConfigure ? (
                <Button type="submit" isLoading={savingNumber}>
                  {savingNumber ? "Saving..." : "Save Connected Number"}
                </Button>
              ) : null}
            </form>

            {clickToChatUrl && storeQrDataUrl ? (
              <div className="flex flex-col items-center rounded border border-hairline bg-alabaster p-3 text-center sm:col-span-4">
                <p className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  <QrCode className="h-3 w-3 text-champagne" />
                  Scan to Chat
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={storeQrDataUrl}
                  alt="Scan to open store WhatsApp chat"
                  className="h-24 w-24 rounded-xs border border-hairline bg-white p-1"
                />
              </div>
            ) : null}
          </div>

          <details
            open={initialData.cloudApi.isConfigured}
            className="border-t border-hairline pt-3 text-xs"
          >
            <summary className="cursor-pointer select-none font-semibold uppercase tracking-wider text-ink-muted hover:text-ink">
              Optional: Meta Cloud API Environment Status
            </summary>
            <div className="mt-3 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {[
                  ["WHATSAPP_PHONE_NUMBER_ID", initialData.cloudApi.hasPhoneNumberId],
                  ["WHATSAPP_BUSINESS_ACCOUNT_ID", initialData.cloudApi.hasBusinessAccountId],
                  ["WHATSAPP_ACCESS_TOKEN", initialData.cloudApi.hasAccessToken],
                  ["WHATSAPP_WEBHOOK_VERIFY_TOKEN", initialData.cloudApi.hasWebhookVerifyToken],
                  ["WHATSAPP_APP_SECRET", initialData.cloudApi.hasAppSecret],
                ].map(([key, configured]) => (
                  <div
                    key={String(key)}
                    className="flex items-center justify-between rounded border border-hairline bg-alabaster px-2.5 py-1.5"
                  >
                    <code className="text-[10px] text-ink-secondary">
                      {String(key)}
                    </code>
                    <span
                      className={`text-[10px] font-semibold uppercase ${
                        configured ? "text-success" : "text-ink-muted"
                      }`}
                    >
                      {configured ? "Set" : "Optional"}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-ink-muted">
                Webhook Callback URL: <code>/api/webhooks/whatsapp</code>
              </p>
            </div>
          </details>
        </div>

        {/* Direct WhatsApp Quick Launcher & Enquiry Testing */}
        <div className="rounded-md border border-hairline bg-canvas p-6 space-y-4 lg:col-span-6">
          <div className="flex items-center gap-2 border-b border-hairline pb-3">
            <Webhook className="h-4 w-4 text-champagne" />
            <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink">
              Quick WhatsApp Composer &amp; Enquiry Test
            </h2>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="wa-test-phone">Customer / Target WhatsApp Phone</Label>
              <Input
                id="wa-test-phone"
                value={testTargetPhone}
                onChange={(e) => setTestTargetPhone(e.target.value)}
                placeholder="918452831800"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wa-test-msg">Message Text</Label>
              <Input
                id="wa-test-msg"
                value={testMessageText}
                onChange={(e) => setTestMessageText(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {directSendPreviewUrl ? (
                <Button asChild type="button">
                  <a
                    href={directSendPreviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Send className="mr-1.5 h-3.5 w-3.5" />
                    Open in WhatsApp (No API)
                  </a>
                </Button>
              ) : null}

              {canConfigure ? (
                <Button
                  type="button"
                  variant="outline"
                  isLoading={runningAction === "simulate"}
                  onClick={() =>
                    runAction(
                      "simulate",
                      {
                        action: "SIMULATE_INBOUND",
                        fromPhone: testTargetPhone,
                        senderName: "Storefront Verification",
                        messageText: testMessageText,
                      },
                      "Inbound thread & Admin Enquiry logged."
                    )
                  }
                >
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                  Test Enquiry Queue
                </Button>
              ) : null}

              {canConfigure && initialData.cloudApi.isConfigured ? (
                <Button
                  type="button"
                  variant="outline"
                  isLoading={runningAction === "cloud_test"}
                  onClick={() =>
                    runAction(
                      "cloud_test",
                      {
                        action: "SEND_CLOUD_TEST",
                        toPhone: testTargetPhone,
                        templateName: "hello_world",
                        languageCode: "en_US",
                      },
                      "Meta Cloud API test template dispatched successfully."
                    )
                  }
                >
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  Send Cloud API Test
                </Button>
              ) : null}
            </div>

            <p className="text-[11px] leading-relaxed text-ink-muted">
              Click <strong>Open in WhatsApp (No API)</strong> to launch WhatsApp
              Web or App immediately with your message prefilled. Use{" "}
              <strong>Test Enquiry Queue</strong> to verify{" "}
              <Link href="/admin/enquiries" className="underline">
                /admin/enquiries
              </Link>{" "}
              routing cleanly.
            </p>
          </div>
        </div>
      </div>

      {/* Automated Order Notification Log */}
      <div className="rounded-md border border-hairline bg-canvas p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink">
              Automated Order WhatsApp Queue &amp; Dispatch Log
            </h2>
            <p className="text-xs text-ink-muted">
              Created automatically when opted-in customers place or update orders.
            </p>
          </div>
        </div>

        {initialData.notifications.length === 0 ? (
          <p className="py-8 text-center text-xs text-ink-secondary">
            No WhatsApp order notifications logged yet. Place an order with{" "}
            <em>&ldquo;Send order &amp; shipment updates on WhatsApp&rdquo;</em>{" "}
            checked to trigger automated dispatch.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-hairline text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="py-2 pr-4">Time (IST)</th>
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">Event</th>
                  <th className="py-2 pr-4">Recipient</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Details / Message</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {initialData.notifications.map((row) => {
                  const preview =
                    typeof row.payload?.messagePreview === "string"
                      ? row.payload.messagePreview
                      : row.templateName ?? row.eventType;
                  const manualUrl = buildWhatsAppClickToChatUrl({
                    businessPhone: row.recipient,
                    message: preview,
                  });

                  return (
                    <tr key={row.id} className="align-top">
                      <td className="py-3 pr-4 whitespace-nowrap text-ink-muted">
                        {formatIstDateTime(row.createdAt)}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap font-medium">
                        {row.orderId && row.orderNumber ? (
                          <Link
                            href={`/admin/orders/${row.orderId}`}
                            className="underline underline-offset-4 hover:text-champagne"
                          >
                            {row.orderNumber}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        {row.eventType}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap tabular-nums">
                        {formatWhatsAppDisplay(row.recipient)}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <Badge
                          variant={
                            row.status === "SENT" ||
                            row.status === "DELIVERED" ||
                            row.status === "READ"
                              ? "default"
                              : "outline"
                          }
                        >
                          {row.status}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 max-w-sm">
                        <p className="text-ink-secondary">{preview}</p>
                        {row.lastError ? (
                          <p className="mt-1 text-[11px] text-ink-muted">
                            {row.lastError}
                          </p>
                        ) : null}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {manualUrl ? (
                            <a
                              href={manualUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded border border-obsidian bg-obsidian px-2.5 py-1 text-[11px] font-medium text-white hover:bg-obsidian/90"
                            >
                              Send via WhatsApp
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => copyMessageText(row.id, preview)}
                            className="inline-flex items-center gap-1 rounded border border-hairline px-2 py-1 text-[11px] font-medium text-ink-secondary hover:border-obsidian hover:text-ink"
                          >
                            {copiedId === row.id ? (
                              <>
                                <Check className="h-3 w-3 text-success" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy
                              </>
                            )}
                          </button>
                          {canOperateOrders &&
                          (row.status === "QUEUED" || row.status === "FAILED") ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              isLoading={runningAction === `direct-${row.id}`}
                              onClick={() =>
                                runAction(
                                  `direct-${row.id}`,
                                  {
                                    action: "MARK_DIRECT_SENT",
                                    notificationId: row.id,
                                  },
                                  "Marked as sent via Direct WhatsApp."
                                )
                              }
                            >
                              <CheckCircle2 className="mr-1 h-3 w-3 text-success" />
                              Mark Sent
                            </Button>
                          ) : null}
                          {canConfigure &&
                          initialData.cloudApi.isConfigured &&
                          (row.status === "QUEUED" || row.status === "FAILED") ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              isLoading={runningAction === `retry-${row.id}`}
                              onClick={() =>
                                runAction(
                                  `retry-${row.id}`,
                                  {
                                    action: "RETRY_NOTIFICATION",
                                    notificationId: row.id,
                                  },
                                  "Queued WhatsApp notification dispatched."
                                )
                              }
                            >
                              <RefreshCw className="mr-1 h-3 w-3" />
                              Retry API
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inbound Conversations */}
      <div className="rounded-md border border-hairline bg-canvas p-6 space-y-4">
        <div className="border-b border-hairline pb-3">
          <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink">
            Inbound WhatsApp Conversations &amp; 24h Service Windows
          </h2>
          <p className="text-xs text-ink-muted">
            Inbound webhook messages also route into{" "}
            <Link href="/admin/enquiries" className="underline">
              Customer Enquiries
            </Link>
            .
          </p>
        </div>

        {initialData.conversations.length === 0 ? (
          <p className="py-6 text-center text-xs text-ink-secondary">
            No inbound WhatsApp conversations recorded yet. Click{" "}
            <strong>Verify Inbound Webhook Routing</strong> above to test.
          </p>
        ) : (
          <div className="divide-y divide-hairline">
            {initialData.conversations.map((conv) => {
              const windowActive = conv.serviceWindowActive;
              const replyUrl = buildWhatsAppClickToChatUrl({
                businessPhone: conv.waPhone,
                message: `Hello ${conv.profileName ?? ""}, replying from ${initialData.brandName} regarding your WhatsApp message.`,
              });

              return (
                <div
                  key={conv.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-ink">
                        {conv.profileName || formatWhatsAppDisplay(conv.waPhone)}
                      </span>
                      <span className="text-ink-muted tabular-nums">
                        ({formatWhatsAppDisplay(conv.waPhone)})
                      </span>
                      <Badge variant={windowActive ? "default" : "outline"}>
                        {windowActive ? "24h Window Active" : "Window Expired"}
                      </Badge>
                    </div>
                    <p className="text-ink-secondary">
                      {conv.lastMessagePreview ?? "No message preview"}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      Updated {formatIstDateTime(conv.updatedAt)}
                    </p>
                  </div>

                  {replyUrl ? (
                    <a
                      href={replyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded border border-obsidian px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider hover:bg-obsidian hover:text-white transition-colors"
                    >
                      Reply on WhatsApp
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
