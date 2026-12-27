/**
 * Showcase mode: the site can be explored, but nothing is stored or shared by the server.
 *
 * Keep this on until every write in /api/community checks who is calling and that they own
 * the record, and until match proposals are returned only to the two people involved.
 */
export const SHOWCASE_MODE: boolean = true;
