import { NextResponse } from 'next/server';
import { IN_MEMORY_STORE } from '@/lib/store';

export async function GET() {
  return NextResponse.json(IN_MEMORY_STORE);
}

