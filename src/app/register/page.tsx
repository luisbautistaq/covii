import { RegisterForm } from '@/components/auth/register-form';
import { Logo } from '@/components/logo';

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-4">
          <Logo className="h-24 w-24 text-primary" />
          <div className="text-center">
            <p className="text-muted-foreground">Únete a COVI para conducir más seguro</p>
          </div>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
}
