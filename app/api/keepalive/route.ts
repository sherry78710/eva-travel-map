// 每天由 Vercel 自動呼叫一次：讀一下資料庫，讓 Supabase 知道這個專案有在用，不會因為 7 天沒動靜被暫停
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  { global: { fetch: (input: any, init?: any) => fetch(input, { ...init, cache: 'no-store' }) } }
);

export async function GET() {
  const { count, error } = await sb.from('places').select('id', { count: 'exact', head: true });
  console.log('keepalive', JSON.stringify({ ok: !error, count, error: error?.message }));
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, places: count });
}
