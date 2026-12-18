import type { OrderStatus } from "@prisma/client";
import { UnprocessableError } from "@/lib/errors";

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "SHIPPED", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["OUT_FOR_DELIVERY", "DELIVERED", "RETURN_REQUESTED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "RETURN_REQUESTED"],
  DELIVERED: ["RETURN_REQUESTED"],
  CANCELLED: [],
  RETURN_REQUESTED: ["RETURNED", "DELIVERED"],
  RETURNED: [],
};

const CUSTOMER_CANCELLABLE_STATUSES = new Set<OrderStatus>([
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PROCESSING",
]);

/**
 * Checks whether an order status transition is permitted by the state machine.
 */
export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  if (from === to) return false;
  return ORDER_TRANSITIONS[from].includes(to);
}

/**
 * Throws UnprocessableError if the requested state transition is invalid.
 */
export function assertOrderTransition(
  from: OrderStatus,
  to: OrderStatus
): void {
  if (!canTransitionOrderStatus(from, to)) {
    throw new UnprocessableError(
      `Cannot transition order from ${from} to ${to}`
    );
  }
}

/**
 * Determines whether a customer is permitted to cancel an order before dispatch.
 */
export function isCustomerCancellable(status: OrderStatus): boolean {
  return CUSTOMER_CANCELLABLE_STATUSES.has(status);
}
