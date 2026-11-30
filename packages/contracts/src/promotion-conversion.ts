import { z } from "zod";
import { adChannelSchema } from "./ad-pricing.js";

/**
 * How an accepted guest lead becomes a campaign.
 *
 * The lead was quoted against the banner catalogue; another channel may cost a
 * different amount, so converting there needs an explicit acknowledgement that
 * the guest agreed to the new figure. Nothing is repriced silently.
 */
export const promotionConversionInputSchema = z
  .object({
    channel: adChannelSchema.default("CAPTIVE_PORTAL"),
    /** Null picks the first active product sold for that channel. */
    productKey: z.string().trim().min(1).max(64).nullable().default(null),
    acknowledgePriceChange: z.boolean().default(false),
  })
  .strict();
export type PromotionConversionInput = z.infer<
  typeof promotionConversionInputSchema
>;
