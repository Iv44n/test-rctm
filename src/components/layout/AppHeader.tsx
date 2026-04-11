import { BookOpen, ChevronDown, FileText, LogOut, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { useLogout, useSession } from '@/hooks/useAuth'
import { useSunatCredentials } from '@/hooks/useSunatCredentials'
import { SunatCredentialsBadge } from '../SunatCredentialsBadge'

function getInitials(name?: string, email?: string): string {
  if (name)
    return name
      .split(' ')
      .map((n: string) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()
  if (email) return email.slice(0, 2).toUpperCase()
  return 'U'
}

export function AppHeader() {
  const { data: session } = useSession()
  const { data, isLoading, isError } = useSunatCredentials()
  const logout = useLogout()
  const navigate = useNavigate()

  const email = session?.user?.email ?? ''
  const name = session?.user?.name
  const initials = getInitials(name, email)

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-md supports-backdrop-filter:bg-card/60">
      <div className="mx-auto max-w-screen-2xl px-6 py-0 md:py-4 flex items-center gap-6">
        {/* Logo */}
        <div className="py-2">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
          >
            <FileText className="h-5 w-5 text-primary transition-transform duration-150 group-hover:scale-95" />
            <span className="font-bold tracking-tight text-primary">
              RCTM <span className="text-secondary-foreground">SUNAT</span>
            </span>
          </button>
          <span className="text-xs text-muted-foreground md:hidden">
            {data?.businessName}
          </span>
        </div>

        <div className="h-5 w-px bg-border shrink-0" />

        <div className="hidden md:block">
          <SunatCredentialsBadge
            ruc={data?.ruc ?? ''}
            bussinessName={data?.businessName ?? ''}
            isLoading={isLoading}
            isError={isError}
          />
        </div>

        <div className="flex-1" />

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger>
            <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/60 focus:outline-none group">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="hidden sm:flex flex-col items-start leading-none gap-0.5">
                {name && (
                  <span className="text-[13px] font-semibold text-foreground">
                    {name}
                  </span>
                )}
                <span className="text-[11px] text-muted-foreground">
                  {email}
                </span>
              </div>
              <ChevronDown
                className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
                strokeWidth={2}
              />
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48 rounded-xl">
            <DropdownMenuItem
              onClick={() => navigate('/settings')}
              className="gap-2.5 text-[13px]"
            >
              <Settings
                className="h-3.5 w-3.5 text-muted-foreground"
                strokeWidth={1.75}
              />
              Configuración
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => navigate('/docs')}
              className="gap-2.5 text-[13px]"
            >
              <BookOpen
                className="h-3.5 w-3.5 text-muted-foreground"
                strokeWidth={1.75}
              />
              Documentación
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="gap-2.5 text-[13px] text-destructive focus:text-destructive"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              {logout.isPending ? 'Saliendo...' : 'Cerrar sesión'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
