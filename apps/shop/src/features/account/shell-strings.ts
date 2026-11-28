import type { Lang } from '~/i18n';

const en = {
  nav: 'Account',
  dashboard: 'Dashboard',
  orders: 'Orders',
  returns: 'Returns',
  coupons: 'Coupons',
  addresses: 'Addresses',
  wishlist: 'Wishlist',
  refer: 'Refer & earn',
  profile: 'Profile',
  hi: 'Hi {name}',
  memberSince: 'Member since {date}',
  recentOrders: 'Recent orders',
  allOrders: 'All orders',
  noOrders: 'No orders yet',
  ordersStat: 'Orders',
  returnsStat: 'Returns',
  couponsStat: 'Coupons',
  referStat: 'Referral earnings',
  open: 'Open',
  security: 'Password',
  more: 'View all',
};

const bn: typeof en = {
  nav: 'অ্যাকাউন্ট',
  dashboard: 'ড্যাশবোর্ড',
  orders: 'অর্ডার',
  returns: 'রিটার্ন',
  coupons: 'কুপন',
  addresses: 'ঠিকানা',
  wishlist: 'উইশলিস্ট',
  refer: 'রেফার ও আয়',
  profile: 'প্রোফাইল',
  hi: 'হ্যালো {name}',
  memberSince: 'সদস্য {date} থেকে', // BN-REVIEW
  recentOrders: 'সাম্প্রতিক অর্ডার', // BN-REVIEW
  allOrders: 'সব অর্ডার', // BN-REVIEW
  noOrders: 'এখনও কোনো অর্ডার নেই', // BN-REVIEW
  ordersStat: 'অর্ডার', // BN-REVIEW
  returnsStat: 'রিটার্ন', // BN-REVIEW
  couponsStat: 'কুপন', // BN-REVIEW
  referStat: 'রেফারেল আয়', // BN-REVIEW
  open: 'খুলুন', // BN-REVIEW
  security: 'পাসওয়ার্ড', // BN-REVIEW
  more: 'সব দেখুন', // BN-REVIEW
};

export const shellText = (lang: Lang) => (lang === 'bn' ? bn : en);
