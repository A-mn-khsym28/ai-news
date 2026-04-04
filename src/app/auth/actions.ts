'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  
  // Revalidate layout to force layout and navbar to refetch user state
  revalidatePath('/', 'layout')
  redirect('/')
}
