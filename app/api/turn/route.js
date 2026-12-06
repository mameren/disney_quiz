import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const STUN = { urls: 'stun:stun.relay.metered.ca:80' };
const TURN_URLS = [
  'turn:global.relay.metered.ca:80',
  'turn:global.relay.metered.ca:80?transport=tcp',
  'turn:global.relay.metered.ca:443',
  'turns:global.relay.metered.ca:443?transport=tcp',
];

/**
 * ICE server list for quiz battles (PeerJS).
 * TURN credentials come from env vars so they are not committed to git.
 * Without them, only STUN is returned (works on most home networks).
 */
export function GET() {
  const username = process.env.TURN_USERNAME;
  const credential = process.env.TURN_CREDENTIAL;
  const iceServers = username && credential
    ? [STUN, ...TURN_URLS.map((urls) => ({ urls, username, credential }))]
    : [STUN];
  return NextResponse.json({ iceServers }, { headers: { 'Cache-Control': 'no-store' } });
}
