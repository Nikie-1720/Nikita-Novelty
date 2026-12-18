import { describe, expect, it } from "vitest";
import {
  ALL_PERMISSIONS,
  isAdminPanelRole,
  PERMISSIONS,
  roleHasPermission,
} from "./permissions";

describe("RBAC permission matrix", () => {
  it("grants SUPER_ADMIN all system permissions", () => {
    for (const permission of ALL_PERMISSIONS) {
      expect(roleHasPermission("SUPER_ADMIN", permission)).toBe(true);
    }
  });

  it("restricts ADMIN and MANAGER from SUPER_ADMIN-only settings and user management", () => {
    for (const role of ["ADMIN", "MANAGER"] as const) {
      expect(roleHasPermission(role, PERMISSIONS.PRODUCTS_WRITE)).toBe(true);
      expect(roleHasPermission(role, PERMISSIONS.ORDERS_REFUND)).toBe(true);
      expect(roleHasPermission(role, PERMISSIONS.SETTINGS_WRITE)).toBe(false);
      expect(roleHasPermission(role, PERMISSIONS.USERS_MANAGE)).toBe(false);
      expect(roleHasPermission(role, PERMISSIONS.AUDIT_READ)).toBe(false);
      expect(isAdminPanelRole(role)).toBe(true);
    }
  });

  it("scopes STAFF and SALESPERSON to sales, fulfilment, and inventory only", () => {
    for (const role of ["STAFF", "SALESPERSON"] as const) {
      expect(roleHasPermission(role, PERMISSIONS.ORDERS_READ)).toBe(true);
      expect(roleHasPermission(role, PERMISSIONS.ORDERS_FULFIL)).toBe(true);
      expect(roleHasPermission(role, PERMISSIONS.INVENTORY_ADJUST)).toBe(true);
      expect(roleHasPermission(role, PERMISSIONS.ORDERS_REFUND)).toBe(false);
      expect(roleHasPermission(role, PERMISSIONS.PRODUCTS_WRITE)).toBe(false);
      expect(roleHasPermission(role, PERMISSIONS.PAYMENTS_READ)).toBe(false);
      expect(isAdminPanelRole(role)).toBe(true);
    }
    expect(roleHasPermission("SALESPERSON", PERMISSIONS.CUSTOMERS_READ)).toBe(true);
  });

  it("grants CUSTOMER zero administrative permissions and denies admin panel entry", () => {
    expect(isAdminPanelRole("CUSTOMER")).toBe(false);
    for (const permission of ALL_PERMISSIONS) {
      expect(roleHasPermission("CUSTOMER", permission)).toBe(false);
    }
  });
});
