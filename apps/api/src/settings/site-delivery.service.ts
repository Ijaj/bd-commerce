import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const TTL_MS = 60_000;

export interface DeliveryZoneSummary {
  id: string;
  nameEn: string;
  nameBn: string | null;
  chargeP: number;
  etaMinDays: number;
  etaMaxDays: number;
  freeAboveP: number | null;
  isDefault: boolean;
}

/** Delivery zones for the public site payload (C102 B2). In-memory cache, busted by zone writes. */
@Injectable()
export class SiteDeliveryService {
  private cache: { at: number; zones: DeliveryZoneSummary[] } | null = null;

  constructor(private readonly prisma: PrismaService) {}

  async zones(): Promise<DeliveryZoneSummary[]> {
    if (this.cache && Date.now() - this.cache.at < TTL_MS) return this.cache.zones;
    const rows = await this.prisma.deliveryZone.findMany({
      orderBy: [{ sort: 'asc' }, { nameEn: 'asc' }],
    });
    const zones = rows.map((z) => ({
      id: z.id,
      nameEn: z.nameEn,
      nameBn: z.nameBn,
      chargeP: z.baseChargeP,
      etaMinDays: z.etaMinDays,
      etaMaxDays: z.etaMaxDays,
      freeAboveP: z.freeAboveP,
      isDefault: z.isDefault,
    }));
    this.cache = { at: Date.now(), zones };
    return zones;
  }

  invalidate() {
    this.cache = null;
  }
}
