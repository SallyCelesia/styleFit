import { getCustomerNotifications } from '../services/customerNotificationService.js';

export async function listCustomerNotifications(request, response) {
  const notifications = await getCustomerNotifications(request.user.id);
  return response.status(200).json({ data: notifications });
}
