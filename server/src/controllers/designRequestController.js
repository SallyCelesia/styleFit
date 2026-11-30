import {
  addAdditionalRevision, createDesignRequest, findRequest, findRequestForCustomer,
  listAllRequests, listRequestsForCustomer, updateRequest,
} from '../services/designRequestService.js';
import { ADMIN_KEY, customerKey, openEventStream } from '../services/notificationService.js';

const MAX_REQUESTS_PER_DESIGN = 3;

export async function submitDesignRequest(request, response) {
  const input = request.body ?? {};
  if (typeof input.productName !== 'string' || !input.productName.trim()) {
    return response.status(400).json({ message: 'A product name is required.' });
  }
  const record = await createDesignRequest(request.user, input);
  return response.status(201).json({ data: record });
}

export async function getMyDesignRequests(request, response) {
  const records = await listRequestsForCustomer(request.user.id);
  return response.status(200).json({ data: records });
}

export async function sendAdditionalRequest(request, response) {
  const record = await findRequestForCustomer(request.params.requestId, request.user.id);
  if (!record) return response.status(404).json({ message: 'Design request not found.' });
  if (record.requestCount >= MAX_REQUESTS_PER_DESIGN) {
    return response.status(409).json({ message: 'You have reached the three-request limit for this design.' });
  }
  const details = typeof request.body?.details === 'string' ? request.body.details.trim() : '';
  if (!details) return response.status(400).json({ message: 'Additional details are required.' });
  return response.status(200).json({ data: await addAdditionalRevision(record, details) });
}

export async function customerDecision(request, response) {
  const record = await findRequestForCustomer(request.params.requestId, request.user.id);
  if (!record) return response.status(404).json({ message: 'Design request not found.' });
  const action = request.body?.action;
  if (action !== 'accepted' && action !== 'cancelled') {
    return response.status(400).json({ message: 'Action must be "accepted" or "cancelled".' });
  }
  return response.status(200).json({ data: await updateRequest(record, { status: action }) });
}

export async function getAllDesignRequests(request, response) {
  const records = await listAllRequests();
  return response.status(200).json({ data: records });
}

export async function respondAsDesigner(request, response) {
  const record = await findRequest(request.params.requestId);
  if (!record) return response.status(404).json({ message: 'Design request not found.' });
  const { status, suggestion } = request.body ?? {};
  if (status === 'approved') {
    return response.status(200).json({ data: await updateRequest(record, { status, suggestion: '', designerRespondedAt: Date.now() }) });
  }
  if (status === 'needs-response') {
    if (typeof suggestion !== 'string' || !suggestion.trim()) {
      return response.status(400).json({ message: 'A suggestion is required.' });
    }
    return response.status(200).json({ data: await updateRequest(record, { status, suggestion: suggestion.trim(), designerRespondedAt: Date.now() }) });
  }
  return response.status(400).json({ message: 'Status must be "approved" or "needs-response".' });
}

export function streamForCustomer(request, response) {
  return openEventStream(request, response, customerKey(request.user.id));
}

export function streamForAdmin(request, response) {
  return openEventStream(request, response, ADMIN_KEY);
}
