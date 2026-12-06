import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ImageService } from './images';
import { PUBLIC_WHERE } from './sql';

/** Active brands with at least one product visible on the storefront (C102 B3). */
@Injectable()
export class BrandsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly images: ImageService,
  ) {}

  async list(limit: number) {
    const rows = await this.prisma.$queryRaw<{ id: string; n: number }[]>(Prisma.sql`
      SELECT b.id, count(*)::int AS n
      FROM products p
      JOIN categories pc ON pc.id = p.primary_category_id
      JOIN brands b ON b.id = p.brand_id AND b.active
      WHERE ${PUBLIC_WHERE}
        AND EXISTS (SELECT 1 FROM variants v WHERE v.product_id = p.id AND v.is_active)
      GROUP BY b.id, b.name_en
      ORDER BY n DESC, b.name_en ASC
      LIMIT ${limit}`);
    const brands = await this.prisma.brand.findMany({
      where: { id: { in: rows.map((r) => r.id) } },
      include: { logo: true },
    });
    const byId = new Map(brands.map((b) => [b.id, b]));
    return {
      items: rows.flatMap((r) => {
        const b = byId.get(r.id);
        if (!b) return [];
        return [
          {
            id: b.id,
            slug: b.slug,
            nameEn: b.nameEn,
            nameBn: b.nameBn,
            logo: this.images.setOrNull(b.logo, b.nameEn),
            productCount: r.n,
          },
        ];
      }),
    };
  }
}
