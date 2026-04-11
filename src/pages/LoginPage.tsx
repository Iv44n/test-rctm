import { useForm } from '@tanstack/react-form'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { useState } from 'react'
import z from 'zod'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useSignInEmail } from '@/hooks/useAuth'
import { useRouter } from '@/hooks/useRouter'

const loginSchema = z.object({
  email: z.email('Ingresa un email válido'),
  password: z.string().min(1, 'La contraseña es requerida')
})

export default function LoginPage() {
  const router = useRouter()
  const { mutate: signInEmail, isPending: isPendingSignInEmail } =
    useSignInEmail()
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm({
    defaultValues: { email: '', password: '' },
    validators: {
      onChange: loginSchema
    },
    onSubmit: ({ value: { email, password } }) => {
      signInEmail({ email, password })
    }
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Iniciar sesión</CardTitle>
        <CardDescription className="text-sm">
          Ingresa tus credenciales para acceder al sistema
        </CardDescription>
      </CardHeader>

      <form
        onSubmit={e => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
      >
        <CardContent>
          <FieldGroup>
            <form.Field name="email">
              {field => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name} className="text-sm">
                      Correo electrónico
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={e => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="example@gmail.com"
                      className="py-4"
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

            <form.Field name="password">
              {field => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name} className="text-sm">
                      Contraseña
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        id={field.name}
                        name={field.name}
                        type={showPassword ? 'text' : 'password'}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        className={`pr-10 py-4 ${
                          isInvalid
                            ? 'border-destructive focus-visible:ring-destructive'
                            : ''
                        }`}
                        placeholder="••••••••"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full w-10 px-3"
                        onClick={() => setShowPassword(prev => !prev)}
                      >
                        {showPassword ? <EyeOff /> : <Eye />}
                      </Button>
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
          </FieldGroup>
        </CardContent>

        <CardFooter className="mt-4 flex-col gap-4">
          <form.Subscribe
            selector={state => [state.canSubmit, state.isSubmitting]}
          >
            {([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                disabled={!canSubmit || isPendingSignInEmail}
                className="w-full gap-2 py-5"
              >
                {isSubmitting || isPendingSignInEmail ? (
                  'Ingresando...'
                ) : (
                  <>
                    <LogIn />
                    Iniciar sesión
                  </>
                )}
              </Button>
            )}
          </form.Subscribe>
          <p className="text-foreground">
            ¿No tienes una cuenta?{' '}
            <button
              type="button"
              onClick={() => {
                form.reset()
                router.replace('/register')
              }}
              className="font-medium text-popover-foreground underline-offset-4 hover:underline"
            >
              Regístrate
            </button>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
