import { describe, expect, it } from "vitest";
import {
  assertOrderTransition,
  canTransitionOrderStatus,
  isCustomerCancellable,
} from "./order-state-machine";
import { UnprocessableError } from "@/lib/errors";

describe("order state machine", () => {
  it("allows valid forward fulfilment transitions", () => {
    expect(canTransitionOrderStatus("PENDING_PAYMENT", "CONFIRMED")).toBe(true);
    expect(canTransitionOrderStatus("CONFIRMED", "PROCESSING")).toBe(true);
    expect(canTransitionOrderStatus("PROCESSING", "SHIPPED")).toBe(true);
    expect(canTransitionOrderStatus("SHIPPED", "OUT_FOR_DELIVERY")).toBe(true);
    expect(canTransitionOrderStatus("OUT_FOR_DELIVERY", "DELIVERED")).toBe(true);
  });

  it("blocks invalid or terminal state transitions", () => {
    expect(canTransitionOrderStatus("CANCELLED", "CONFIRMED")).toBe(false);
    expect(canTransitionOrderStatus("DELIVERED", "CANCELLED")).toBe(false);
    expect(canTransitionOrderStatus("CONFIRMED", "CONFIRMED")).toBe(false);
    expect(() => assertOrderTransition("DELIVERED", "SHIPPED")).toThrow(
      UnprocessableError
    );
  });

  it("restricts customer cancellation strictly to pre-shipment statuses", () => {
    expect(isCustomerCancellable("PENDING_PAYMENT")).toBe(true);
    expect(isCustomerCancellable("CONFIRMED")).toBe(true);
    expect(isCustomerCancellable("PROCESSING")).toBe(true);
    expect(isCustomerCancellable("SHIPPED")).toBe(false);
    expect(isCustomerCancellable("DELIVERED")).toBe(false);
  });
});
