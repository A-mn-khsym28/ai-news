import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/utils/supabase/server'
import { Newspaper, User, LogOut } from 'lucide-react'
import { signOut } from '@/app/auth/actions'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let isPremium = false
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_status')
      .eq('id', user.id)
      .single()
    isPremium = profile?.subscription_status === 'premium'
  }

  return (
    <nav className="border-b border-gray-200 bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center text-blue-600 gap-2">
              <Newspaper size={28} />
              <span className="font-bold text-xl tracking-tight text-gray-900">AI Newsroom</span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4 pl-4 border-l border-gray-200">
                {/* Go Premium badge for free users */}
                {!isPremium && (
                  <Link
                    href="/pricing"
                    className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full hover:opacity-90 transition-opacity shadow-sm"
                  >
                    ✨ Go Premium
                  </Link>
                )}
                <div className="text-sm font-medium text-gray-700 hidden sm:block">
                  {user.user_metadata?.full_name || user.email}
                </div>
                {user.user_metadata?.avatar_url ? (
                  <Image 
                    src={user.user_metadata.avatar_url} 
                    alt="Profile"
                    width={36}
                    height={36}
                    className="w-9 h-9 rounded-full border border-gray-200 shadow-sm object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100">
                    <User size={18} className="text-blue-600" />
                  </div>
                )}
                
                <form action={signOut}>
                  <button 
                    type="submit"
                    className="p-2 ml-2 text-gray-400 hover:text-red-600 transition-colors rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
                    title="Sign Out"
                  >
                    <LogOut size={20} />
                  </button>
                </form>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-5 py-2.5 border border-transparent text-sm font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
