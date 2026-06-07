export async function createNotification(recipientId: string, notifPayload: { type: string, title: string, body?: string, message?: string, caseId?: string }) {
  try {
    const res = await fetch('/api/notify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        recipientId,
        type: notifPayload.type,
        title: notifPayload.title,
        body: notifPayload.body || notifPayload.message || '',
        caseId: notifPayload.caseId || null
      })
    });
    const result = await res.json();
    return result;
  } catch (error) {
    console.error('Failed to create notification via server proxy:', error);
  }
}
