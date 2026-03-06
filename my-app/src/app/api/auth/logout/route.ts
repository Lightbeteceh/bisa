import { NextResponse } from 'next/server';
import { clearAccount } from '@/lib/db';

export async function POST() {
  clearAccount();
  return NextResponse.json({ success: true });
}
