import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  getShiprocketConfigStatus,
  isShiprocketConfigured,
} from "./shiprocket-client";
import { adminShipmentCreateSchema } from "@/modules/admin/admin.schemas";

describe("Shiprocket config & dispatch schemas", () => {
  const originalEmail = process.env.SHIPROCKET_EMAIL;
  const originalPassword = process.env.SHIPROCKET_PASSWORD;
  const originalPickup = process.env.SHIPROCKET_PICKUP_LOCATION;

  afterEach(() => {
    process.env.SHIPROCKET_EMAIL = originalEmail;
    process.env.SHIPROCKET_PASSWORD = originalPassword;
    process.env.SHIPROCKET_PICKUP_LOCATION = originalPickup;
  });

  it("detects unconfigured vs configured Shiprocket credentials", () => {
    process.env.SHIPROCKET_EMAIL = "";
    process.env.SHIPROCKET_PASSWORD = "";
    expect(isShiprocketConfigured()).toBe(false);
    expect(getShiprocketConfigStatus().pickupLocation).toBe("Primary");

    process.env.SHIPROCKET_EMAIL = "dispatch@nikitanovelty.in";
    process.env.SHIPROCKET_PASSWORD = "secret";
    process.env.SHIPROCKET_PICKUP_LOCATION = "BhuleshwarWarehouse";
    expect(isShiprocketConfigured()).toBe(true);
    expect(getShiprocketConfigStatus().pickupLocation).toBe(
      "BhuleshwarWarehouse"
    );
  });

  it("validates both legacy manual shipment payloads and Shiprocket payloads", () => {
    expect(
      adminShipmentCreateSchema.safeParse({
        courierName: "Delhivery",
        awbCode: "AWB123456",
        trackingUrl: "",
        markOrderShipped: true,
      }).success
    ).toBe(true);

    expect(
      adminShipmentCreateSchema.safeParse({
        provider: "SHIPROCKET",
        pickupLocation: "BhuleshwarWarehouse",
        weightGrams: 750,
        markOrderShipped: true,
      }).success
    ).toBe(true);
  });
});
