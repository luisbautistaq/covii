import { LoginForm } from '@/components/auth/login-form';
import { Logo } from '@/components/logo';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-4">
          <Logo className="h-16 w-16 text-primary" />
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground">COVI</h1>
            <p className="text-muted-foreground">Tu copiloto virtual de confianza</p>
          </div>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
