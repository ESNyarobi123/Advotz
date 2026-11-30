import { z } from "zod";
import { AD_CHANNELS, type AdChannel } from "./ad-pricing.js";

/**
 * Paid advertising against recognised revenue.
 *
 * The window is the period in which the cash was received. Each payment is then
 * reported in its current position: still deferred, recognised, or refunded.
 */
export const adRevenueQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(30),
  channel: z.enum(AD_CHANNELS).optional(),
});
export type AdRevenueQuery = z.infer<typeof adRevenueQuerySchema>;

export type AdRevenueTotals = {
  /** Every payment received in the window, including ones later refunded. */
  cashReceivedTzs: string;
  /** Confirmed and moved to advertising revenue. */
  recognizedTzs: string;
  /** Confirmed but the campaign has not gone live. */
  deferredTzs: string;
  refundedTzs: string;
  /** Partner commission accrued on those payments and not reversed. */
  partnerCommissionTzs: string;
  /** Recognised revenue minus partner commission. */
  netRevenueTzs: string;
  campaigns: number;
  payments: number;
};

export type AdRevenueChannelRow = {
  /** Null when a campaign has no catalogue product (should be rare). */
  channel: AdChannel | null;
  cashReceivedTzs: string;
  recognizedTzs: string;
  campaigns: number;
};

export type AdRevenueAdvertiserRow = {
  advertiserId: string | null;
  name: string;
  cashReceivedTzs: string;
  recognizedTzs: string;
  campaigns: number;
};

export type AdRevenuePartnerRow = {
  partnerResellerId: string;
  name: string;
  cashReceivedTzs: string;
  commissionTzs: string;
  campaigns: number;
};

export type AdRevenueDay = {
  date: string;
  cashReceivedTzs: string;
};

export type AdRevenueReport = {
  days: number;
  from: string;
  to: string;
  channel: AdChannel | null;
  totals: AdRevenueTotals;
  byChannel: AdRevenueChannelRow[];
  byAdvertiser: AdRevenueAdvertiserRow[];
  byPartner: AdRevenuePartnerRow[];
  byDay: AdRevenueDay[];
  generatedAt: string;
};
