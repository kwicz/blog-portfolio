import { Redis } from '@upstash/redis';
import { NextRequest, NextResponse } from 'next/server';

const redis = Redis.fromEnv();
export const config = {
  runtime: 'edge',
};

const RATE_LIMIT = 10;
const RATE_WINDOW_SECONDS = 60;

export default async function incr(req: NextRequest): Promise<NextResponse> {
  if (req.method !== 'POST') {
    return new NextResponse('use POST', { status: 405 });
  }
  if (req.headers.get('Content-Type') !== 'application/json') {
    return new NextResponse('must be json', { status: 400 });
  }

  const body = await req.json();
  let slug: string | undefined = undefined;
  if ('slug' in body) {
    slug = body.slug;
  }
  if (!slug) {
    return new NextResponse('Slug not found', { status: 400 });
  }
  const ip = req.ip;

  if (ip) {
    const rateLimitKey = ['rate', ip].join(':');
    const requests = await redis.incr(rateLimitKey);
    if (requests === 1) {
      await redis.expire(rateLimitKey, RATE_WINDOW_SECONDS);
    }
    if (requests > RATE_LIMIT) {
      return new NextResponse('Too many requests', { status: 429 });
    }
  }
  if (ip) {
    // Hash the IP in order to not store it directly in your db.
    const buf = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(ip)
    );
    const hash = Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    // deduplicate the ip for each slug
    const isNew = await redis.set(['deduplicate', hash, slug].join(':'), true, {
      nx: true,
      ex: 24 * 60 * 60,
    });
    if (!isNew) {
      new NextResponse(null, { status: 202 });
    }
  }
  await redis.incr(['pageviews', 'projects', 'blogs', slug].join(':'));
  return new NextResponse(null, { status: 202 });
}
