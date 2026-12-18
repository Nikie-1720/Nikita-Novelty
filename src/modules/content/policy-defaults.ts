export interface StoreDefaultPageDefinition {
  slug: "about" | "privacy" | "terms" | "shipping" | "cancellation" | "refunds";
  title: string;
  pageType: "INFORMATIONAL" | "LEGAL";
  seoTitle: string;
  seoDescription: string;
  content: string;
}

/**
 * Single source of truth for Nikita Novelty storefront policies and craft page.
 * Shared cleanly between Prisma database seeding and offline fallback reads.
 */
export const STORE_DEFAULT_PAGES: StoreDefaultPageDefinition[] = [
  {
    slug: "about",
    title: "About Nikita Novelty",
    pageType: "INFORMATIONAL",
    seoTitle: "About Nikita Novelty — Bhuleshwar, Mumbai Craft House",
    seoDescription:
      "Handcrafted saree covers, bridal potlis, batuas, watch cases, and gift boxes from Bhuleshwar, Mumbai.",
    content: [
      "Located in the heart of Bhuleshwar, Mumbai (2nd Phofalwadi, Near Surati Hotel, Mumbai 400002), Nikita Novelty crafts thoughtful wardrobe storage and ceremonial packaging for Indian homes and wedding trousseaus.",
      "Every quilted saree organizer, embroidered blouse cover, pearl-handled batua, silk potli, watch case, and bangle box is inspected for sturdy zippers, neat piping, and lasting colourfast detail.",
      "1. OUR SHOP\n2nd Phofalwadi, Near Surati Hotel, Bhuleshwar, Mumbai 400002, Maharashtra, India.\nWhatsApp & Customer Desk: +91 84528 31800 (Monday to Saturday, 10:30 AM – 7:30 PM IST).",
    ].join("\n\n"),
  },
  {
    slug: "shipping",
    title: "Shipping & Delivery Policy",
    pageType: "LEGAL",
    seoTitle: "Shipping & Delivery Policy",
    seoDescription:
      "Order dispatch timelines, pan-India courier delivery windows, shipping charges, and RTO terms for Nikita Novelty.",
    content: [
      "At Nikita Novelty, every organizer, bridal potli, and gift box is carefully quality-checked and packed in protective moisture-resistant sleeves prior to dispatch from our shop in Bhuleshwar, Mumbai.",
      "1. DISPATCH & HANDLING TIMELINE\n• Standard retail orders are processed and dispatched within 1–2 business days (Monday to Saturday, excluding national and Maharashtra public holidays).\n• Bulk wedding trousseau, festive hamper, or made-to-order quantities may require additional preparation time, which is confirmed clearly on WhatsApp (+91 84528 31800) before payment.",
      "2. ESTIMATED DELIVERY WINDOWS ACROSS INDIA\n• Mumbai Metropolitan Region & Maharashtra: 2–4 business days after dispatch.\n• Major Metro Cities (Delhi NCR, Bengaluru, Chennai, Hyderabad, Kolkata, Ahmedabad, Pune): 4–6 business days after dispatch.\n• Rest of India & Remote / North-East Pincodes: 6–9 business days depending on courier connectivity.",
      "3. SHIPPING CHARGES & PINCODE SERVICEABILITY\n• Serviceability and applicable shipping charges (or complimentary shipping thresholds) are calculated and shown transparently on your Cart and Checkout summary before you confirm payment.\n• Cash on Delivery (COD) availability may depend on pincode serviceability and order value limits configured at checkout.",
      "4. ORDER TRACKING & UNDELIVERED PARCELS (RTO)\n• Once handed over to our courier partner, tracking details (Courier Name & Airway Bill / AWB number) appear in your My Account > Orders page and are shared via WhatsApp/Email where enabled.\n• Couriers make up to 3 delivery attempts. If a shipment is returned to origin (RTO) due to an incorrect address, unreachable phone number, or refusal at doorstep, any re-dispatch or prepaid refund will incur actual forward and return shipping charges.",
    ].join("\n\n"),
  },
  {
    slug: "cancellation",
    title: "Cancellation Policy",
    pageType: "LEGAL",
    seoTitle: "Cancellation Policy",
    seoDescription:
      "Pre-dispatch free order cancellation, already-dispatched shipping deduction rules, and refund timelines.",
    content: [
      "We understand plans can change—especially during busy wedding and festive shopping. Our cancellation policy is structured fairly depending on whether your order has left our Bhuleshwar shop.",
      "1. FREE CANCELLATION BEFORE DISPATCH\n• Orders in PENDING_PAYMENT, CONFIRMED, or PROCESSING status (prior to courier handover) can be cancelled free of cost directly from My Account > Orders or by messaging our team on WhatsApp (+91 84528 31800).\n• Prepaid orders cancelled prior to dispatch qualify for a 100% full refund with zero deductions.",
      "2. CANCELLATION AFTER DISPATCH (IN-TRANSIT ORDERS)\n• Once an order is packed and marked SHIPPED or OUT_FOR_DELIVERY (tracking AWB generated), the courier dispatch cannot always be halted free of charge.\n• If you cancel an order after dispatch or refuse delivery of a dispatched parcel, actual two-way shipping and courier handling fees (forward + return transit charges) will be deducted from your refundable amount once the parcel reaches us safely.",
      "3. REFUND SETTLEMENT FOR CANCELLED PREPAID ORDERS\n• Approved cancellation refunds (net of applicable dispatch shipping fees if already shipped) are initiated within 1–2 business days and credited to your original UPI/Card payment method within 5–7 business days.",
      "4. CANCELLATIONS BY NIKITA NOVELTY\n• In rare circumstances such as stock discrepancy, courier embargo on a destination pincode, or incomplete address/payment verification, Nikita Novelty reserves the right to cancel the order and refund 100% of any amount already paid.",
    ].join("\n\n"),
  },
  {
    slug: "refunds",
    title: "Return & Refund Policy",
    pageType: "LEGAL",
    seoTitle: "Return & Refund Policy — 7-Day Easy Returns",
    seoDescription:
      "1-week (7-day) return window, shipping deduction on dispatched returns, unboxing video proof, and 5–7 day refund SLA.",
    content: [
      "Customer satisfaction is central to our craft. Nikita Novelty offers a transparent 1-week (7-day) return and exchange policy from the date your order is delivered.",
      "1. 1-WEEK (7-DAY) RETURN WINDOW\n• You may raise a return or exchange request within 7 calendar days (1 week) from the date of delivery.\n• Requests raised after 7 days from delivery cannot be accepted unless covered by an explicit pre-agreed bulk defect resolution.",
      "2. ELIGIBILITY & CONDITION REQUIREMENTS\n• Returned items must be completely unused, unwashed, undamaged, and in resalable condition with all original packaging, gift boxes, potli strings, tags, and invoice intact.\n• Products returned stained, altered, missing parts/rod accessories, or damaged due to improper customer handling will not qualify for a refund.",
      "3. SHIPPING FEE DEDUCTION ON DISPATCHED / NON-DEFECTIVE RETURNS\n• Customer-Initiated Returns (Change of Mind / Size or Colour Swap): Because the order has already been dispatched and handled in transit, forward shipping charges and return reverse-pickup charges will be deducted from the refund amount (or customers may self-ship via a trackable courier at their own cost).\n• Damaged, Defective, or Wrong Item Delivered: If you receive a damaged piece, manufacturing defect, or incorrect item due to our error, we provide reverse pickup at zero charge or reimburse return shipping and issue a 100% full refund or free replacement.",
      "4. MANDATORY UNBOXING VIDEO FOR DAMAGE / MISSING ITEMS\n• To prevent transit tampering disputes, claims for damaged items, missing pieces, or wrong variants must be reported within 48 hours of delivery on WhatsApp (+91 84528 31800) with your Order Number.\n• Please attach a continuous, unedited 360-degree parcel unboxing video clearly showing the sealed courier label before opening the package.",
      "5. REFUND PROCESSING & TIMELINES\n• Once your returned parcel arrives at our Bhuleshwar shop (2nd Phofalwadi, Near Surati Hotel, Bhuleshwar, Mumbai 400002), our quality team inspects it within 2 business days.\n• Approved refunds are processed within 5–7 business days to your original UPI, debit/credit card, or net-banking source. Refunds for Cash on Delivery (COD) orders are remitted via IMPS/NEFT/UPI after verifying your bank/UPI details on WhatsApp or your registered email.",
    ].join("\n\n"),
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    pageType: "LEGAL",
    seoTitle: "Privacy Policy",
    seoDescription:
      "How Nikita Novelty collects, stores, secures, and uses personal information under Indian data protection norms.",
    content: [
      "Nikita Novelty is committed to safeguarding your personal information when you browse our catalogue, place an order, or contact our Bhuleshwar, Mumbai shop.",
      "1. INFORMATION WE COLLECT\n• Account & Contact Details: Full name, email address, phone/WhatsApp number, and encrypted authentication credentials.\n• Order & Delivery Details: Shipping addresses, pincode, order history, payment reference IDs (such as UTR reference numbers or payment gateway transaction IDs), and server-generated GST/order invoices. We never store your full card CVV, PIN, or net-banking passwords on our servers.",
      "2. HOW WE USE YOUR INFORMATION\n• Processing, packing, dispatching, and tracking your orders.\n• Issuing digital bills, facilitating returns/refunds, and verifying manual UPI/UTR payments against bank statements.\n• Sending transactional order confirmation, invoice PDF, and shipment updates via Email and WhatsApp when opted in.\n• Preventing fraud, duplicate payments, and unauthorized account access.",
      "3. DATA SHARING & SECURITY\n• We never sell or rent customer phone numbers, emails, or addresses to third-party marketers.\n• Necessary delivery details are shared strictly with authorized fulfilment partners (courier logistics, payment processors such as Razorpay when enabled, and transactional messaging infrastructure) solely to complete your order.\n• Account sessions use signed HTTP-only cookies and HTTPS transport safeguards.",
    ].join("\n\n"),
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    pageType: "LEGAL",
    seoTitle: "Terms & Conditions",
    seoDescription:
      "Terms of use, INR pricing, handcrafted variation notice, payments, intellectual property, and Mumbai jurisdiction.",
    content: [
      "Welcome to Nikita Novelty. By accessing our website or placing an order with our store located at 2nd Phofalwadi, Near Surati Hotel, Bhuleshwar, Mumbai 400002, Maharashtra, India, you agree to the terms below.",
      "1. ELIGIBILITY & ACCOUNT ACCURACY\n• You confirm that you are legally competent to contract under the Indian Contract Act, 1872 and that all delivery contact numbers, email addresses, and shipping details provided at checkout are complete and accurate.",
      "2. PRICING, TAXES & AVAILABILITY\n• All listed prices are in Indian Rupees (INR) and are inclusive of applicable Indian taxes unless explicitly noted otherwise.\n• While we maintain live inventory tracking, all orders are subject to physical stock verification at our Mumbai warehouse. Coupon codes are validated server-side and cannot be combined unless specified.",
      "3. HANDCRAFTED & ARTISANAL PRODUCT NOTICE\n• Many of our potli bags, batuas, embroidered pouches, saree covers, and festive gift boxes feature hand-stitched embroidery, zari, gota, beads, pearls, and brocade fabrics. Subtle variations in motif placement, bead sheen, or screen-calibrated colour tones are natural hallmarks of handcrafted Indian goods and are not treated as manufacturing defects.",
      "4. ORDERS, PAYMENTS & VERIFICATION\n• Accepted checkout methods include Cash on Delivery (where eligible), direct UPI QR Code payment (subject to valid UTR bank reconciliation), and online card/gateway checkout where configured.\n• Orders paid via UPI QR enter verification review against our bank ledger prior to final dispatch.",
      "5. INTELLECTUAL PROPERTY\n• All product photography, catalogue copy, SKU designs, brand marks (\"NIKITA NOVELTY\"), and website layouts are the property of Nikita Novelty. Unauthorized copying, commercial scraping, or redistribution of store imagery is prohibited.",
      "6. LIMITATION OF LIABILITY & FORCE MAJEURE\n• Nikita Novelty's maximum aggregate liability for any direct claim relating to an order is limited to the net invoice amount paid for that specific order.\n• We are not liable for courier or supply delays caused by events beyond reasonable control, including severe weather, strikes, public holidays, or transport disruptions.",
      "7. GOVERNING LAW & JURISDICTION\n• These Terms & Conditions and all transactions with Nikita Novelty are governed by the laws of India, with exclusive jurisdiction vested in the competent courts of Mumbai, Maharashtra.",
    ].join("\n\n"),
  },
];

export const STORE_PAGE_FALLBACK_MAP: Record<
  string,
  { title: string; content: string; seoTitle: string; seoDescription: string }
> = Object.fromEntries(
  STORE_DEFAULT_PAGES.map((page) => [
    page.slug,
    {
      title: page.title,
      content: page.content,
      seoTitle: page.seoTitle,
      seoDescription: page.seoDescription,
    },
  ])
);
