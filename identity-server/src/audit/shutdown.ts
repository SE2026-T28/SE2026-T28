/** Finish queued audit writes while the database connection is still available. */
export async function drainAuditBeforeDisconnect(
  drain: () => Promise<void>,
  disconnect: () => Promise<void>,
): Promise<void> {
  let drainError: unknown;
  try {
    await drain();
  } catch (error) {
    drainError = error;
  }
  await disconnect();
  if (drainError) throw drainError;
}
