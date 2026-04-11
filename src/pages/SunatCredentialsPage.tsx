import { useForm } from '@tanstack/react-form'
import { ExternalLink, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import z from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useSaveSunatCredentials,
  useSunatCredentials,
  useUpdateSunatCredentials
} from '@/hooks/useSunatCredentials'

const credentialsSchema = z.object({
  ruc: z
    .string()
    .trim()
    .length(11, 'El RUC debe tener 11 dígitos')
    .regex(/^\d+$/, 'Solo números'),
  solUser: z
    .string()
    .trim()
    .min(1, 'Usuario SOL requerido')
    .max(20, 'Máximo 20 caracteres'),
  solPassword: z
    .string()
    .trim()
    .min(1, 'Password SOL requerido')
    .max(50, 'Máximo 50 caracteres'),
  clientId: z
    .string()
    .trim()
    .min(1, 'Client ID requerido')
    .max(100, 'Máximo 100 caracteres'),
  clientSecret: z
    .string()
    .trim()
    .min(1, 'Client Secret requerido')
    .max(200, 'Máximo 200 caracteres')
})

export default function SunatCredentialsPage() {
  const { data: credentials, isLoading } = useSunatCredentials()
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({})
  const navigate = useNavigate()

  const save = useSaveSunatCredentials()
  const update = useUpdateSunatCredentials()
  const isEditing = !!credentials

  const form = useForm({
    defaultValues: {
      ruc: credentials?.ruc ?? '',
      solUser: credentials?.solUser ?? '',
      solPassword: credentials?.solPassword ?? '',
      clientId: credentials?.clientId ?? '',
      clientSecret: credentials?.clientSecret ?? ''
    },
    validators: {
      onChange: credentialsSchema
    },
    onSubmit: async ({ value }) => {
      const payload = {
        ruc: value.ruc,
        solUser: value.solUser,
        solPassword: value.solPassword,
        clientId: value.clientId,
        clientSecret: value.clientSecret
      }
      if (isEditing) {
        update.mutate(payload)
      } else {
        save.mutate(payload, {
          onSuccess: () => navigate('/dashboard')
        })
      }
    }
  })

  const toggleShow = (field: string) =>
    setShowSecrets(prev => ({ ...prev, [field]: !prev[field] }))

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="mt-2 h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: <>
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Info header */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="p-4 sm:p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <ShieldCheck className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {isEditing
                ? 'Actualizar credenciales SUNAT'
                : 'Configurar credenciales SUNAT'}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isEditing
                ? 'Actualiza tus credenciales para mantener la conexión activa.'
                : 'Ingresa tus credenciales para consultar facturas automáticamente.'}
            </p>
          </div>
        </div>
      </div>

      {/* Aviso seguridad */}
      <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
        🔐 Tus credenciales son cifradas y almacenadas de forma segura.
      </div>

      {/* Formulario */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <form
          onSubmit={e => {
            e.preventDefault()
            e.stopPropagation()
            form.handleSubmit()
          }}
          className="divide-y divide-border"
        >
          <FieldGroup>
            {/* RUC */}
            <div className="px-4 sm:px-5 pt-4">
              <form.Field name="ruc">
                {field => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs text-muted-foreground uppercase tracking-wide"
                      >
                        RUC
                      </FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="00000000000"
                        maxLength={11}
                        inputMode="numeric"
                        autoComplete="off"
                        className="max-w-xs"
                      />
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                          className="text-sm"
                        />
                      )}
                    </Field>
                  )
                }}
              </form.Field>
            </div>

            {/* Usuario SOL + Password SOL */}
            <div className="px-4 sm:px-5 grid gap-4 sm:grid-cols-2">
              <form.Field name="solUser">
                {field => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs text-muted-foreground uppercase tracking-wide"
                      >
                        Usuario SOL
                      </FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="MODDATOS"
                        autoComplete="off"
                      />
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                          className="text-sm"
                        />
                      )}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="solPassword">
                {field => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs text-muted-foreground uppercase tracking-wide"
                      >
                        Contraseña SOL
                      </FieldLabel>
                      <div className="relative">
                        <Input
                          id={field.name}
                          name={field.name}
                          type={showSecrets.solPassword ? 'text' : 'password'}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={e => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                          placeholder="••••••••"
                          autoComplete="new-password"
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => toggleShow('solPassword')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showSecrets.solPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                          className="text-sm"
                        />
                      )}
                    </Field>
                  )
                }}
              </form.Field>
            </div>

            {/* Banner ayuda API credentials */}
            <div className="px-4 sm:px-5 py-3 bg-blue-50 dark:bg-blue-950/30 flex items-center justify-between">
              <p className="text-xs text-blue-700 dark:text-blue-400">
                ¿No sabes cómo obtener tu Client ID y Client Secret?
              </p>
              <a
                href="/docs/sunat"
                className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1 shrink-0 ml-4"
              >
                Ver guía <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Client ID */}
            <div className="px-4 sm:px-5">
              <form.Field name="clientId">
                {field => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs text-muted-foreground uppercase tracking-wide"
                      >
                        ID de Cliente{' '}
                        <span
                          title="En SUNAT se muestra como 'ID'"
                          className="underline"
                        >
                          (ID)
                        </span>
                      </FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="Tu Client ID de SUNAT"
                        autoComplete="off"
                      />
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                          className="text-sm"
                        />
                      )}
                    </Field>
                  )
                }}
              </form.Field>
            </div>

            {/* Client Secret */}
            <div className="px-4 sm:px-5 pb-4">
              <form.Field name="clientSecret">
                {field => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs text-muted-foreground uppercase tracking-wide"
                      >
                        Clave Secreta{' '}
                        <span
                          title="En SUNAT se muestra como 'Clave'"
                          className="underline"
                        >
                          (Clave)
                        </span>
                      </FieldLabel>
                      <div className="relative">
                        <Input
                          id={field.name}
                          name={field.name}
                          type={showSecrets.clientSecret ? 'text' : 'password'}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={e => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                          placeholder="Tu Client Secret"
                          autoComplete="new-password"
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => toggleShow('clientSecret')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showSecrets.clientSecret ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {isInvalid && (
                        <FieldError
                          errors={field.state.meta.errors}
                          className="text-sm"
                        />
                      )}
                    </Field>
                  )
                }}
              </form.Field>
            </div>
          </FieldGroup>

          {/* Submit */}
          <div className="px-4 sm:px-5 py-4 bg-muted/20 flex justify-end">
            <form.Subscribe
              selector={state => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, isSubmitting]) => (
                <Button
                  type="submit"
                  disabled={!canSubmit || save.isPending || update.isPending}
                  className="w-full sm:w-auto"
                >
                  {isSubmitting || save.isPending || update.isPending
                    ? 'Guardando...'
                    : isEditing
                      ? 'Actualizar credenciales'
                      : 'Guardar credenciales'}
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </div>
    </div>
  )
}
