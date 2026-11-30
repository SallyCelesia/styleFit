import Notification from '../models/Notification.js';

export function saveCustomerNotification(record) {
  return Notification.create({
    customerId: record.customerId,
    designRequestId: record.id,
    status: record.status,
    productName: record.productName,
    productImage: record.productImage ?? '',
    category: record.category ?? '',
    suggestion: record.suggestion ?? '',
    requestCount: record.requestCount ?? 1,
  });
}

export function getCustomerNotifications(customerId) {
  return Notification.find({ customerId }).sort({ createdAt: -1 }).lean();
}
