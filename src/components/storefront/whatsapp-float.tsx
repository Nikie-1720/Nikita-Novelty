"use client";

import { buildWhatsAppClickToChatUrl } from "@/lib/whatsapp-links";

interface WhatsAppFloatProps {
  whatsappNumber: string | null;
  brandName: string;
}

/**
 * Floating circular WhatsApp click-to-chat logo button.
 * Only renders when the business owner has configured a WhatsApp number in StoreSettings.
 */
export function WhatsAppFloat({
  whatsappNumber,
  brandName,
}: WhatsAppFloatProps) {
  if (!whatsappNumber) {
    return null;
  }

  const href = buildWhatsAppClickToChatUrl({
    businessPhone: whatsappNumber,
    message: `Hello ${brandName}, I have an enquiry regarding your collection.`,
  });
  if (!href) {
    return null;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg ring-1 ring-black/10 transition-all duration-200 hover:scale-105 hover:bg-[#1EBE5D] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2"
    >
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 fill-current"
        aria-hidden="true"
      >
        <path d="M16.004 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.256.592 4.46 1.716 6.404L3.1 29.05l6.814-1.787a12.74 12.74 0 0 0 6.09 1.547h.005c7.068 0 12.796-5.73 12.796-12.8 0-3.42-1.332-6.635-3.75-9.053A12.71 12.71 0 0 0 16.004 3.2Zm7.448 18.21c-.312.88-1.825 1.682-2.52 1.787-.646.096-1.462.136-2.36-.15-.544-.172-1.244-.404-2.14-.79-3.766-1.627-6.225-5.418-6.413-5.67-.188-.25-1.53-2.036-1.53-3.884 0-1.848.968-2.756 1.312-3.133.344-.376.75-.47 1-.47.25 0 .5.002.718.013.23.012.54-.088.844.645.313.752 1.063 2.598 1.157 2.786.094.188.156.407.031.658-.125.25-.188.407-.375.626-.188.22-.395.49-.563.658-.187.187-.383.39-.164.766.218.376.971 1.602 2.086 2.596 1.434 1.278 2.642 1.674 3.017 1.862.375.188.594.156.813-.094.22-.25.938-1.095 1.188-1.471.25-.376.5-.313.844-.188.344.125 2.188 1.032 2.563 1.22.375.188.625.282.719.438.094.157.094.907-.219 1.787Z" />
      </svg>
    </a>
  );
}
