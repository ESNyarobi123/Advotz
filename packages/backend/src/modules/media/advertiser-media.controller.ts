import { Body, Controller, Post, Query, UseGuards } from "@nestjs/common";
import { UserRole } from "@advo/contracts";
import {
  CurrentUser,
  Roles,
  RolesGuard,
  SessionAuthGuard,
  type RequestActor,
} from "../../common/guards/session.guard.js";
import { badRequest } from "../../common/errors.js";
import { enforceRateLimit } from "../../common/rate-limit.js";
import { MAX_UPLOAD_BYTES, uploadAdvertiserCreative } from "./media.service.js";

/**
 * Advertiser-owned creative uploads.
 *
 * Same raw `image/*` body as every other upload surface. The asset is owned by
 * the advertiser, not the user, so a booking can prove the picture belongs to
 * the business paying for it; a pasted external URL is refused at booking time.
 */
@Controller("advertiser/media")
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(UserRole.ADVERTISER)
export class AdvertiserMediaController {
  @Post("creative")
  async uploadCreative(
    @CurrentUser() a: RequestActor,
    @Body() body: unknown,
    @Query("name") name?: string,
  ) {
    // Each upload runs two encodes of a 1600 px image; the bucket bounds CPU.
    await enforceRateLimit("media-advertiser-creative", a.id, 30, 3600);

    if (!Buffer.isBuffer(body)) {
      badRequest(
        `Send the image as the raw request body with an image/* Content-Type (max ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB)`,
      );
    }

    return uploadAdvertiserCreative(a.id, {
      buffer: body,
      fileName: name ?? null,
    });
  }
}
