'use client';

import { useState } from 'react';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { Button } from '@/shared/ui/button';
import { Avatar, AvatarFallback } from '@/shared/ui/avatar';
import { LogOut, LayoutDashboard, BookOpen, LogIn, Zap, Menu, X } from 'lucide-react';
import { AVATAR_COLORS } from '@/shared/constants/quiz';

export function Header() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);

  const colorIndex = session?.user.name
    ? session.user.name.charCodeAt(0) % AVATAR_COLORS.length
    : 0;

  const navLinks = (
    <>
      <Link href="/dashboard" onClick={() => setOpen(false)}>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start md:w-auto rounded-lg text-slate-600 hover:text-purple-700 hover:bg-purple-50 font-medium"
        >
          <LayoutDashboard className="w-4 h-4 mr-1.5 text-purple-500" />
          Кабинет
        </Button>
      </Link>

      {session?.user.role === 'ORGANIZER' && (
        <Link href="/quizzes" onClick={() => setOpen(false)}>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start md:w-auto rounded-lg text-slate-600 hover:text-purple-700 hover:bg-purple-50 font-medium"
          >
            <BookOpen className="w-4 h-4 mr-1.5 text-purple-500" />
            Мои викторины
          </Button>
        </Link>
      )}

      <Link href="/join" onClick={() => setOpen(false)}>
        <Button
          size="sm"
          className="w-full justify-start md:w-auto md:ml-1 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-sm font-medium"
        >
          <LogIn className="w-4 h-4 mr-1.5" />
          Присоединиться
        </Button>
      </Link>
    </>
  );

  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="w-full max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-3 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-sm">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            КвизПлатформа
          </h1>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks}
          {session && (
            <div className="flex items-center gap-2 ml-3 pl-3 border-l border-slate-200">
              <Avatar className="w-8 h-8">
                <AvatarFallback
                  className={`bg-gradient-to-br ${AVATAR_COLORS[colorIndex]} text-white text-sm font-bold`}
                >
                  {session.user.name?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-slate-700 max-w-[120px] truncate">
                {session.user.name}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                onClick={() => signOut({ callbackUrl: '/login' })}
                title="Выйти"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          )}
        </nav>

        <div className="flex md:hidden items-center gap-2">
          {session && (
            <Avatar className="w-8 h-8">
              <AvatarFallback
                className={`bg-gradient-to-br ${AVATAR_COLORS[colorIndex]} text-white text-sm font-bold`}
              >
                {session.user.name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          )}
          <button
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            onClick={() => setOpen((v) => !v)}
            aria-label="Меню"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t bg-white px-4 py-3 space-y-1">
          {navLinks}
          {session && (
            <div className="pt-2 mt-1 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700 truncate max-w-[200px]">
                {session.user.name}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg gap-1.5"
                onClick={() => signOut({ callbackUrl: '/login' })}
              >
                <LogOut className="w-4 h-4" />
                Выйти
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
