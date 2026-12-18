export interface ServiceabilityQuery {
  pickupPincode: string;
  deliveryPincode: string;
  weightKg: number;
  cod: boolean;
}

export interface ServiceabilityResult {
  serviceable: boolean;
  courierName?: string;
  estimatedDays?: number;
  ratePaise?: number;
}

export interface CreateShipmentRequest {
  orderNumber: string;
  orderDateIso: string;
  recipientName: string;
  phone: string;
  email: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  pincode: string;
  items: Array<{
    name: string;
    sku: string;
    units: number;
    sellingPriceRupees: number;
  }>;
  paymentMethod: "Prepaid" | "COD";
  subtotalRupees: number;
  weightKg: number;
  pickupLocation?: string;
}

export interface CreateShipmentResult {
  externalOrderId: string;
  externalShipmentId: string;
  awbCode?: string;
  courierName?: string;
  labelUrl?: string;
  trackingUrl?: string;
}

/**
 * Provider-independent shipping adapter contract.
 */
export interface ShippingProviderAdapter {
  readonly providerName: string;
  checkServiceability(query: ServiceabilityQuery): Promise<ServiceabilityResult>;
  createShipment(req: CreateShipmentRequest): Promise<CreateShipmentResult>;
  cancelShipment(externalOrderId: string): Promise<void>;
}
