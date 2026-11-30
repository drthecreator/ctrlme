'use client'

import { useId, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ButtonLink } from '@/components/button-link'
import {
  AtSign,
  BadgeCheck,
  ChevronRight,
  Clock,
  Globe,
  Mail,
  Phone,
  Plus,
  Trash2,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { fieldClass } from '@/components/onboarding/onboarding-flow'
import { initials } from '@/lib/circle'
import { defaultAlertPrefs, useIdentity, type AlertPrefs } from '@/lib/identity-store'
import { cn } from '@/lib/utils'
import { usePrototype, usePrototypeCopy } from '@/lib/prototype-context'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function ProfileSettings() {
  const id = useId()
  const router = useRouter()
  const { state, update, reset } = useIdentity()
  const prototype = usePrototype()
  const copy = usePrototypeCopy()
  const isV3 = prototype.version === 'v3'
  const { identity } = state
  const [adding, setAdding] = useState(false)
  const [newEmail, setNewEmail] = useState('')
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const newEmailRef = useRef<HTMLInputElement>(null)

  const prefsFor = (key: string): AlertPrefs => state.alertRouting[key] ?? defaultAlertPrefs(key)
  const setPref = (key: string, patch: Partial<AlertPrefs>) =>
    update((s) => ({
      ...s,
      alertRouting: { ...s.alertRouting, [key]: { ...(s.alertRouting[key] ?? defaultAlertPrefs(key)), ...patch } },
    }))
  const mine = prefsFor('me')
  const recipients = state.circle.grants.filter((g) => g.scopes.includes('alertas'))

  const addEmail = () => {
    const address = newEmail.trim().toLowerCase()
    if (!EMAIL_PATTERN.test(address)) {
      setError('Escribe un correo válido.')
      requestAnimationFrame(() => newEmailRef.current?.focus())
      return
    }
    if (identity.emails.some((e) => e.address === address)) {
      setError('Ya estás vigilando este correo.')
      requestAnimationFrame(() => newEmailRef.current?.focus())
      return
    }
    update((s) => ({ ...s, identity: { ...s.identity, emails: [...s.identity.emails, { address, verified: false }] } }))
    setNewEmail('')
    setError('')
    setAdding(false)
  }

  return (
    <div className="flex flex-col gap-6 px-5">
      <section aria-labelledby={`${id}-identity`} className="surface flex items-center gap-4 rounded-3xl p-5">
        <span
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary font-serif text-2xl text-primary-foreground"
        >
          {(identity.name.trim()[0] ?? identity.emails[0]?.address[0] ?? '?').toUpperCase()}
        </span>
        <div className="min-w-0">
          <h2 id={`${id}-identity`} className="text-lg font-semibold">
            {identity.name || copy('Sin nombre')}
          </h2>
          <p className="truncate text-sm text-muted-foreground">{identity.emails[0]?.address}</p>
        </div>
      </section>

      <ButtonLink
        href="/circulo"
        className="surface flex min-h-16 items-center gap-3 rounded-3xl p-4 transition-colors hover:bg-muted/40"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Users className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[0.9375rem] font-semibold">{copy('Mi círculo')}</span>
          <span className="block text-sm text-muted-foreground">
            {copy('Gestiona la identidad de otras personas con su permiso, y decide quién ve la tuya.')}
          </span>
        </span>
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden="true" />
      </ButtonLink>

      {isV3 ? (
        <Group title={prototype.language === 'en' ? 'Accessibility' : 'Accesibilidad'} hint={prototype.language === 'en' ? 'Your preferences are saved on this device.' : 'Tus preferencias se guardan en este dispositivo.'}>
          <div className="flex flex-col gap-4 p-4">
  <div className="flex flex-col gap-2">
  <label htmlFor="prototype-language" className="text-sm font-semibold">Idioma / Language</label>
  <select id="prototype-language" value={prototype.language} onChange={(event) => prototype.setLanguage(event.target.value as 'es' | 'en')} className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring">
  <option value="es">Español</option>
  <option value="en">English</option>
  </select>
  </div>
            <fieldset>
              <legend className="text-sm font-semibold">{prototype.language === 'en' ? 'Appearance' : 'Apariencia'}</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(['light', 'dark'] as const).map((theme) => (
                  <button key={theme} type="button" aria-pressed={prototype.theme === theme} onClick={() => prototype.setTheme(theme)} className={cn('min-h-11 rounded-xl border px-3 text-sm font-semibold', prototype.theme === theme ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card')}>
                    {theme === 'light' ? (prototype.language === 'en' ? 'Light' : 'Claro') : (prototype.language === 'en' ? 'Dark' : 'Oscuro')}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-sm font-semibold">{prototype.language === 'en' ? 'Text size' : 'Tamaño del texto'}</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {([100, 125, 150] as const).map((scale) => (
                  <button key={scale} type="button" aria-pressed={prototype.fontScale === scale} onClick={() => prototype.setFontScale(scale)} className={cn('min-h-11 rounded-xl border px-2 text-sm font-semibold', prototype.fontScale === scale ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card')}>
                    {`${scale}%`}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="flex min-h-12 items-center justify-between gap-3 text-sm font-semibold">
              {prototype.language === 'en' ? 'High contrast' : 'Alto contraste'}
              <Switch checked={prototype.contrast === 'high'} onCheckedChange={(checked) => prototype.setContrast(checked ? 'high' : 'normal')} aria-label={prototype.language === 'en' ? 'Enable high contrast' : 'Activar alto contraste'} />
            </label>
          </div>
        </Group>
      ) : null}

      <Group title="Datos vigilados" hint="Los buscamos en filtraciones y fuentes públicas.">
        {identity.emails.map((email) => (
          <Row
            key={email.address}
            icon={Mail}
            title={email.address}
            subtitle={email.verified ? 'Verificado · Vigilancia activa' : 'Revisa tu bandeja para verificarlo'}
            aside={
              email.verified ? (
                <BadgeCheck className="size-5 text-success" aria-label={copy('Verificado')} />
              ) : (
                <Button
                  size="touch-sm"
                  variant="outline"
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      identity: {
                        ...s.identity,
                        emails: s.identity.emails.map((e) => (e.address === email.address ? { ...e, verified: true } : e)),
                      },
                    }))
                  }
                >
                  {copy('Verificar')}
                </Button>
              )
            }
          />
        ))}
        {adding ? (
          <div className="p-4">
            <label htmlFor={`${id}-new`} className="text-sm font-semibold">
              {copy('Nuevo correo')}
            </label>
            <input
              ref={newEmailRef}
              id={`${id}-new`}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoFocus
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) addEmail()
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-new-error` : undefined}
              placeholder="trabajo@empresa.com"
              className={cn(fieldClass, 'mt-2')}
            />
            {error ? (
              <p id={`${id}-new-error`} className="mt-2 text-sm font-medium text-destructive">
                {copy(error)}
              </p>
            ) : null}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="ghost" size="touch-sm" onClick={() => setAdding(false)}>
                {copy('Cancelar')}
              </Button>
              <Button size="touch-sm" onClick={addEmail}>
                {copy('Añadir')}
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex min-h-14 w-full items-center gap-3 px-4 text-left text-[0.9375rem] font-semibold text-primary transition-colors hover:bg-muted/60"
          >
            <span className="flex size-10 items-center justify-center rounded-xl border border-dashed border-primary/40">
              <Plus className="size-4" aria-hidden="true" />
            </span>
            {copy('Añadir otro correo')}
          </button>
        )}
        <Row icon={Phone} title={identity.phone || copy('Teléfono')} subtitle={identity.phone ? 'Vigilancia activa' : 'No añadido'} />
        <Row
          icon={AtSign}
          title={identity.instagram ? `@${identity.instagram}` : 'Instagram'}
          subtitle={identity.instagram ? 'Perfil público analizado' : 'No añadido'}
        />
      </Group>

      <Group title="Cuentas conectadas">
        <Row
          icon={Globe}
          title="Google"
          subtitle={identity.googleConnected ? 'Solo lectura de sesiones' : 'Desconectada'}
          aside={
            <Switch
              checked={identity.googleConnected}
              onCheckedChange={(checked) =>
                update((s) => ({ ...s, identity: { ...s.identity, googleConnected: checked } }))
              }
              aria-label={copy('Cuenta de Google conectada')}
            />
          }
        />
      </Group>

      <Group title="Avisos">
        <Row
          icon={Mail}
          title="Notificaciones de filtraciones"
          subtitle="Al momento, en este teléfono"
          aside={
            <Switch
              checked={mine.breaches}
              onCheckedChange={(checked) => setPref('me', { breaches: checked })}
              aria-label={copy('Notificaciones de filtraciones')}
            />
          }
        />
        <Row
          icon={Clock}
          title="Análisis semanal"
          subtitle="Cada lunes a las 9:00"
          aside={
            <Switch
              checked={mine.summary}
              onCheckedChange={(checked) => setPref('me', { summary: checked })}
              aria-label={copy('Análisis semanal')}
            />
          }
        />
      </Group>

      <Group
        title="Quién más recibe tus avisos"
        hint="Solo las personas a las que diste permiso en Mi círculo. Tú decides qué les llega."
      >
        {recipients.length === 0 ? (
          <p className="p-4 text-sm leading-relaxed text-muted-foreground">
            {copy('Nadie recibe tus avisos. Puedes dar permiso a alguien de confianza desde')}{' '}
            <Link href="/circulo" className="font-semibold text-primary underline-offset-4 hover:underline">
              {copy('Mi círculo')}
            </Link>
            .
          </p>
        ) : (
          recipients.map((person) => {
            const prefs = prefsFor(person.id)
            const first = person.name.split(' ')[0]
            return (
              <div key={person.id}>
                <div className="flex items-center gap-3 px-4 pt-4">
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-primary"
                  >
                    {initials(person.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[0.9375rem] font-semibold">{person.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{copy(person.relation)}</p>
                  </div>
                </div>
                <Row
                  icon={Mail}
                  title="Avisos de filtraciones"
                  subtitle={`Se lo contamos a ${first} por correo`}
                  aside={
                    <Switch
                      checked={prefs.breaches}
                      onCheckedChange={(checked) => setPref(person.id, { breaches: checked })}
                      aria-label={copy(`Avisos de filtraciones para ${person.name}`)}
                    />
                  }
                />
              </div>
            )
          })
        )}
      </Group>

      <section aria-labelledby={`${id}-privacy`} className="rounded-3xl border border-destructive/20 p-4">
        <h2 id={`${id}-privacy`} className="font-semibold">
          {copy('Tus datos en Ctrl+Me')}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {copy('Guardamos solo los datos que ves aquí, cifrados. Puedes borrarlos cuando quieras.')}
        </p>
        {confirmDelete ? (
          isV3 ? (
            <div
              className="fixed inset-0 z-50 grid place-items-center bg-foreground/50 p-4"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setConfirmDelete(false)
              }}
            >
              <section role="alertdialog" aria-modal="true" aria-labelledby={`${id}-delete-title`} aria-describedby={`${id}-delete-description`} className="w-full max-w-md rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-2xl">
                <h2 id={`${id}-delete-title`} className="text-xl font-semibold">{copy('Borrar todos tus datos')}</h2>
                <p id={`${id}-delete-description`} role="alert" className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy('Esta acción no se puede deshacer. Se eliminarán tu perfil, preferencias y acciones guardadas.')}</p>
                <div className="mt-6 flex justify-end gap-2">
                  <Button id="delete-account-cancel" variant="outline" size="touch-sm" autoFocus onClick={() => setConfirmDelete(false)}>{copy('Cancelar')}</Button>
                  <Button variant="destructive" size="touch-sm" onClick={() => { reset(); router.push('/') }}>{copy('Sí, borrar todo')}</Button>
                </div>
              </section>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Confirmar eliminación">
              <Button variant="ghost" size="touch-sm" onClick={() => setConfirmDelete(false)}>{copy('Cancelar')}</Button>
              <Button variant="destructive" size="touch-sm" onClick={() => { reset(); router.push('/') }}>{copy('Sí, borrar todo')}</Button>
            </div>
          )
        ) : (
          <Button variant="destructive" size="touch-sm" className="mt-3 w-full" onClick={() => setConfirmDelete(true)}>
            <Trash2 aria-hidden="true" />
            {copy('Borrar mis datos y cuenta')}
          </Button>
        )}
      </section>
    </div>
  )
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  const id = useId()
  const copy = usePrototypeCopy()
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="px-1 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
        {copy(title)}
      </h2>
      {hint ? <p className="mt-0.5 px-1 text-sm text-muted-foreground">{copy(hint)}</p> : null}
      <div className="surface mt-2 divide-y divide-border/70 overflow-hidden rounded-3xl">{children}</div>
    </section>
  )
}

function Row({
  icon: Icon,
  title,
  subtitle,
  aside,
}: {
  icon: LucideIcon
  title: string
  subtitle: string
  aside?: React.ReactNode
}) {
  const copy = usePrototypeCopy()
  return (
    <div className="flex min-h-16 items-center gap-3 px-4 py-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
        <Icon className="size-[1.125rem]" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.9375rem] font-medium">{copy(title)}</p>
        <p className="truncate text-sm text-muted-foreground">{copy(subtitle)}</p>
      </div>
      {aside}
    </div>
  )
}
