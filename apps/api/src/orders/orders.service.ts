import { HttpStatus, Injectable } from '@nestjs/common';
import { ThrottleService } from '../auth/throttle.service';
import { CustomerError } from '../customers/customers.errors';
import { maskPhone, normalizePhone } from '../customers/phone';
import { itemCountOf } from '../orders-admin/order-lookup';
import { PrismaService } from '../prisma/prisma.service';
import { readDiscounts } from '../promotions/engine/order-discounts';
import { returnableQtyByLine } from '../returns/returns.util';
import { SettingsService } from '../settings/settings.service';
import { ImageService } from '../storefront/images';
import { CommerceError } from './commerce.errors';
import {
  CUSTOMER_SHIPMENT_SELECT,
  canCustomerCancel,
  toCustomerShipments,
} from './order-shipments.view';
import type { OrderListQueryDto } from './orders.dto';

const TRACK_WINDOW_SEC = 15 * 60;
const TRACK_LIMIT = 20;
const TRACK_LIMIT_PER_ORDER = 10;

type LineImageRef = {
  id: string;
  productId: string;
  variantId: string;
  imageMediaId: string | null;
};

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly images: ImageService,
    private readonly throttle: ThrottleService,
    private readonly settings: SettingsService,
  ) {}

  /**
   * Image per order line: the photo it was bought with or, when that photo has since been deleted
   * (the snapshot has no FK), the current photo of the variant or product.
   */
  private async lineImages(lines: LineImageRef[]) {
    const ids = [...new Set(lines.flatMap((l) => l.imageMediaId ?? []))];
    const media = ids.length
      ? await this.prisma.media.findMany({ where: { id: { in: ids } } })
      : [];
    const bought = new Map(media.map((m) => [m.id, m]));
    const missing = lines.filter((l) => !l.imageMediaId || !bought.has(l.imageMediaId));
    const current = missing.length
      ? await this.prisma.productImage.findMany({
          where: { productId: { in: [...new Set(missing.map((l) => l.productId))] } },
          orderBy: [{ sort: 'asc' }, { id: 'asc' }],
          include: { media: true },
        })
      : [];
    return new Map(
      lines.map((l) => {
        const m =
          (l.imageMediaId && bought.get(l.imageMediaId)) ||
          current.find((i) => i.variantId === l.variantId)?.media ||
          current.find((i) => i.productId === l.productId && i.variantId === null)?.media;
        return [l.id, m ? this.images.set(m) : null];
      }),
    );
  }

  async list(customerId: string, q: Pick<OrderListQueryDto, 'page' | 'limit'>) {
    const where = { customerId };
    const [total, orders] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        orderBy: [{ placedAt: 'desc' }, { id: 'desc' }],
        skip: (q.page - 1) * q.limit,
        take: q.limit,
        include: { items: { orderBy: { id: 'asc' } } },
      }),
    ]);
    const images = await this.lineImages(orders.flatMap((o) => o.items.slice(0, 1)));
    return {
      items: orders.map((o) => ({
        orderNo: o.orderNo,
        placedAt: o.placedAt.toISOString(),
        status: o.status,
        grandTotalP: o.grandTotalP,
        itemCount: itemCountOf(o.status, o.items),
        firstImage: (o.items[0] && images.get(o.items[0].id)) ?? null,
      })),
      total,
      page: q.page,
      limit: q.limit,
    };
  }

  async detail(customerId: string, orderNo: string) {
    const o = await this.prisma.order.findFirst({
      where: { orderNo, customerId },
      include: {
        items: { orderBy: { id: 'asc' }, include: { product: { select: { slug: true } } } },
        history: { orderBy: [{ at: 'asc' }, { id: 'asc' }] },
        zone: true,
        payments: { orderBy: { initiatedAt: 'asc' }, take: 1 },
        shipments: { orderBy: { createdAt: 'asc' }, select: CUSTOMER_SHIPMENT_SELECT },
      },
    });
    if (!o) throw new CommerceError(HttpStatus.NOT_FOUND, 'ORDER_NOT_FOUND', 'Order not found.');
    const images = await this.lineImages(o.items);
    const returnable = await returnableQtyByLine(
      this.prisma,
      o,
      (await this.settings.get('returns')).windowDays,
    );
    return {
      orderNo: o.orderNo,
      placedAt: o.placedAt.toISOString(),
      status: o.status,
      paymentStatus: o.paymentStatus,
      paymentMethod: o.paymentMethodChosen,
      lang: o.lang,
      isPreorder: o.isPreorder,
      customerNote: o.customerNote,
      items: o.items.map((i) => ({
        orderItemId: i.id,
        returnableQty: returnable.get(i.id) ?? 0,
        productId: i.productId,
        variantId: i.variantId,
        slug: i.product.slug,
        title: i.titleSnapshot,
        sku: i.sku,
        optionsText: i.optionsText,
        image: images.get(i.id) ?? null,
        qty: i.qty,
        qtyCancelled: i.qtyCancelled,
        unitPriceP: i.unitPriceP,
        lineTotalP: i.lineTotalP,
        discountP: i.discountP,
      })),
      discounts: readDiscounts(o.discountsJson),
      money: {
        subtotalP: o.subtotalP,
        autoDiscountP: o.autoDiscountP,
        couponDiscountP: o.couponDiscountP,
        deliveryChargeP: o.deliveryChargeP,
        deliveryDiscountP: o.deliveryDiscountP,
        grandTotalP: o.grandTotalP,
        paidP: o.paidP,
        refundedP: o.refundedP,
        codDueP: o.codDueP,
      },
      shipTo: {
        name: o.shipName,
        phone: o.shipPhone,
        placeText: o.shipPlaceText,
        line: o.shipLine,
        landmark: o.shipLandmark,
      },
      zone: {
        nameEn: o.zone.nameEn,
        nameBn: o.zone.nameBn,
        etaMinDays: o.zone.etaMinDays,
        etaMaxDays: o.zone.etaMaxDays,
      },
      // Staff notes stay out; the customer sees status and time only.
      history: o.history.map((h) => ({ status: h.toStatus, at: h.at.toISOString() })),
      shipments: toCustomerShipments(o.shipments),
      canCancel: canCustomerCancel(
        o.status,
        o.shipments.map((x) => x.status),
      ),
    };
  }

  /**
   * Order number plus a phone on the order, with the track throttle (failures only). Same 404 for
   * every mismatch. Shared by track and guest cancel.
   */
  async findTracked(orderNo: string, phoneInput: string, ip: string | undefined) {
    const key = `track:ip:${ip ?? 'unknown'}`;
    // Per order number as well, so a botnet cannot guess phones for one order from many IPs.
    const noKey = `track:no:${orderNo.toLowerCase()}`;
    if (
      (await this.throttle.isBlocked(key, TRACK_LIMIT)) ||
      (await this.throttle.isBlocked(noKey, TRACK_LIMIT_PER_ORDER))
    ) {
      throw new CustomerError(
        HttpStatus.TOO_MANY_REQUESTS,
        'TOO_MANY_REQUESTS',
        'Too many lookups. Try again later.',
      );
    }
    const phone = normalizePhone(phoneInput);
    const order = phone
      ? await this.prisma.order.findFirst({
          where: {
            orderNo,
            OR: [{ shipPhone: phone }, { guestPhone: phone }, { customer: { phone } }],
          },
          select: { id: true, customerId: true },
        })
      : null;
    if (!order || !phone) {
      await this.throttle.hit(key, TRACK_WINDOW_SEC);
      await this.throttle.hit(noKey, TRACK_WINDOW_SEC);
      throw new CommerceError(HttpStatus.NOT_FOUND, 'ORDER_NOT_FOUND', 'No order matches.');
    }
    return { orderId: order.id, customerId: order.customerId, phone };
  }

  /** Public tracking: order number plus a phone on the order. */
  async track(orderNo: string, phoneInput: string, ip: string | undefined) {
    const { orderId, phone } = await this.findTracked(orderNo, phoneInput, ip);
    return this.trackView(orderId, phone);
  }

  async trackView(orderId: string, phone: string) {
    const order = await this.prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        items: true,
        history: { orderBy: [{ at: 'asc' }, { id: 'asc' }] },
        zone: true,
        shipments: { orderBy: { createdAt: 'asc' }, select: CUSTOMER_SHIPMENT_SELECT },
      },
    });
    return {
      orderNo: order.orderNo,
      status: order.status,
      placedAt: order.placedAt.toISOString(),
      maskedPhone: maskPhone(phone),
      itemCount: itemCountOf(order.status, order.items),
      grandTotalP: order.grandTotalP,
      etaMinDays: order.zone.etaMinDays,
      etaMaxDays: order.zone.etaMaxDays,
      timeline: order.history.map((h) => ({ status: h.toStatus, at: h.at.toISOString() })),
      shipments: toCustomerShipments(order.shipments),
      canCancel: canCustomerCancel(
        order.status,
        order.shipments.map((x) => x.status),
      ),
    };
  }
}
