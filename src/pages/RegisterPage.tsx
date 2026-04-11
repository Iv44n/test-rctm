import { useForm } from '@tanstack/react-form'
import { Eye, EyeOff, Lock, Mail, User, UserPlus2 } from 'lucide-react'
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { useSignUpEmail } from '@/hooks/useAuth'
import { useRouter } from '@/hooks/useRouter'

const countries = [{ value: 'PE', label: 'Perú' }]

const registerSchema = z
  .object({
    fullName: z.string().min(1, 'El nombre completo es requerido'),
    email: z.email('Ingresa un email válido'),
    country: z.string().min(1, 'El país es requerido'),
    password: z
      .string()
      .min(6, 'La contraseña debe tener al menos 6 caracteres'),
    confirmPassword: z.string().min(1, 'Confirma tu contraseña')
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword']
  })

export default function RegisterPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { mutate: signUpEmail, isPending: isPendingSignUpEmail } =
    useSignUpEmail()

  const form = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      country: '',
      password: '',
      confirmPassword: ''
    },
    validators: {
      onChange: registerSchema
    },
    onSubmit: ({ value: { fullName, email, country, password } }) => {
      signUpEmail({
        email,
        password,
        name: fullName,
        country
      })
    }
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Crear cuenta</CardTitle>
        <CardDescription>
          Completa el formulario para registrarte en el sistema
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
            <form.Field name="fullName">
              {field => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>
                      Nombre completo
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="Juan Pérez"
                        className="pl-9 py-4"
                      />
                      <User
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />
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

            <form.Field name="email">
              {field => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>
                      Correo electrónico
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="example@gmail.com"
                        className="pl-9 py-4"
                      />
                      <Mail
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />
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

            <form.Field name="country">
              {field => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>País</FieldLabel>
                    <Select
                      items={countries}
                      value={field.state.value}
                      onValueChange={value => field.handleChange(value ?? '')}
                    >
                      <SelectTrigger
                        id={field.name}
                        name={field.name}
                        aria-invalid={isInvalid}
                        className="w-full py-4"
                      >
                        <SelectValue placeholder="Selecciona un país" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {countries.map(country => (
                            <SelectItem
                              key={country.value}
                              value={country.value}
                            >
                              {country.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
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
                    <FieldLabel htmlFor={field.name}>Contraseña</FieldLabel>
                    <div className="relative">
                      <Input
                        id={field.name}
                        name={field.name}
                        type={showPassword ? 'text' : 'password'}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        className={`pl-9 pr-10 py-4 ${
                          isInvalid
                            ? 'border-destructive focus-visible:ring-destructive'
                            : ''
                        }`}
                        placeholder="••••••••"
                      />
                      <Lock
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full w-10 px-3"
                        onClick={() => setShowPassword(prev => !prev)}
                      >
                        {showPassword ? (
                          <EyeOff className="text-muted-foreground" />
                        ) : (
                          <Eye className="text-muted-foreground" />
                        )}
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

            <form.Field name="confirmPassword">
              {field => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>
                      Confirmar Contraseña
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        id={field.name}
                        name={field.name}
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        className={`pl-9 pr-10 py-4 ${
                          isInvalid
                            ? 'border-destructive focus-visible:ring-destructive'
                            : ''
                        }`}
                        placeholder="••••••••"
                      />
                      <Lock
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full w-10 px-3"
                        onClick={() => setShowConfirmPassword(prev => !prev)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="text-muted-foreground" />
                        ) : (
                          <Eye className="text-muted-foreground" />
                        )}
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
                disabled={!canSubmit || isPendingSignUpEmail}
                className="w-full gap-2 py-5"
              >
                {isSubmitting || isPendingSignUpEmail ? (
                  'Registrando...'
                ) : (
                  <>
                    <UserPlus2 strokeWidth={1.6} />
                    Registrarse
                  </>
                )}
              </Button>
            )}
          </form.Subscribe>
          <p className="text-foreground">
            ¿Ya tienes una cuenta?{' '}
            <button
              type="button"
              onClick={() => {
                form.reset()
                router.replace('/login')
              }}
              className="font-medium text-popover-foreground underline-offset-4 hover:underline"
            >
              Inicia sesión
            </button>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
