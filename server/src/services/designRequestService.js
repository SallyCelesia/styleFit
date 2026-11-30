import { randomUUID } from 'node:crypto';
import DesignRequest from '../models/DesignRequest.js';
import { publishToAdmins, publishToCustomer } from './notificationService.js';
import { saveCustomerNotification } from './customerNotificationService.js';

function toPlainRecord(record) {
  if (!record) return null;
  const plain = record.toObject ? record.toObject() : { ...record };
  delete plain._id;
  delete plain.__v;
  return plain;
}

async function announce(record) {
  await saveCustomerNotification(record);
  publishToCustomer(record.customerId, 'design-request', record);
  publishToAdmins('design-request', record);
  return record;
}

export async function createDesignRequest(customer, input) {
  const saved = await DesignRequest.create({
    id: randomUUID(),
    customerId: customer.id,
    customerName: customer.name,
    customerEmail: customer.email,
    productName: input.productName.trim(),
    productImage: input.productImage ?? '',
    category: input.category ?? '',
    styleName: input.styleName ?? '',
    size: input.size ?? '',
    color: input.color ?? '',
    measurements: input.measurements ?? {},
    stylePreferences: input.stylePreferences ?? {},
    suggestion: input.suggestion ?? '',
    referenceImage: input.referenceImage ?? null,

    requestCount: 1,
    revisions: [{ number: 1, details: input.suggestion || 'Initial design request submitted.' }],
    status: 'pending',
  });
  return announce(toPlainRecord(saved));
}

export async function listRequestsForCustomer(customerId) {
  return DesignRequest.find({ customerId }).sort({ createdAt: -1 }).select('-_id').lean();
}

export async function listAllRequests() {
  return DesignRequest.find().sort({ createdAt: -1 }).select('-_id').lean();
}

export async function findRequestForCustomer(requestId, customerId) {
  return DesignRequest.findOne({ id: requestId, customerId }).select('-_id').lean();
}

export async function findRequest(requestId) {
  return DesignRequest.findOne({ id: requestId }).select('-_id').lean();
}

export async function updateRequest(record, changes) {
  const saved = await DesignRequest.findOneAndUpdate(
    { id: record.id },
    { $set: changes },
    { returnDocument: 'after', runValidators: true },
  ).select('-_id').lean();
  return saved ? announce(saved) : null;
}

export async function addAdditionalRevision(record, details) {
  const number = record.requestCount + 1;
  return updateRequest(record, {
    requestCount: number,
    revisions: [...record.revisions, { number, details }],
    status: 'pending',
  });
}
