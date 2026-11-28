/** §12.2 */
export interface ReadingJob {
  mentionUri: string;
  mentionCid: string;
  /** The root of the thread the mention sits in, when the mention is itself a reply; absent for a top-level mention. */
  rootUri?: string;
  rootCid?: string;
  authorDid: string;
  authorHandle: string;
  command: string;
  enqueuedAt: string;
}
