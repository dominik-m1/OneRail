import { ArrowRight, Boxes, Check } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { FormField } from '@/components/molecules/FormField';
import { loginReturnTo, useAuth } from '@/features/auth';
import { errorMessage } from '@/lib/http/api-error';

export function LoginPage() {
  const { session, expired, login } = useAuth();
  const location = useLocation();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [errors, setErrors] = useState<{
    username?: string;
    password?: string;
  }>({});
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  if (session) {
    return <Navigate to={loginReturnTo(location.state)} replace />;
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = {
      username: username.trim() ? undefined : 'Enter your username.',
      password: password ? undefined : 'Enter your password.',
    };
    setErrors(next);
    if (next.username || next.password) {
      document.getElementById(next.username ? 'username' : 'password')?.focus();
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      await login(username.trim(), password);
    } catch (failure) {
      setError(errorMessage(failure));
      setPending(false);
    }
  }
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between bg-brand-dark p-14 text-white lg:flex">
        <div className="flex items-center gap-3 text-3xl font-bold tracking-tight">
          <Boxes aria-hidden="true" className="h-9 w-9 text-accent" />
          OneRail<span className="text-accent">.</span>
        </div>
        <div className="max-w-lg">
          <p className="mb-6 text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            A clearer way to manage
          </p>
          <h2 className="text-5xl leading-tight font-semibold tracking-tight">
            Your products.
            <br />
            One organized place.
          </h2>
          <p className="mt-6 max-w-sm text-base leading-relaxed text-white/70">
            Find what you need, keep every detail up to date, and make room for
            what comes next.
          </p>
          <div className="mt-10 flex flex-wrap gap-5 text-sm text-white/80">
            {['Find', 'Organize', 'Manage'].map((text) => (
              <span key={text} className="flex items-center gap-2">
                <Check aria-hidden="true" className="h-4 w-4 text-accent" />
                {text}
              </span>
            ))}
          </div>
        </div>
        <p className="text-xs text-white/50">
          Product catalog · Demo workspace
        </p>
      </section>
      <section className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm">
          <div className="mb-12 flex items-center gap-2 text-2xl font-bold text-brand lg:hidden">
            <Boxes aria-hidden="true" className="h-7 w-7" />
            OneRail.
          </div>
          <p className="text-xs font-semibold tracking-widest text-brand uppercase">
            Welcome to OneRail
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">
            Sign in to your workspace
          </h1>
          <p className="mt-3 text-sm text-muted">
            Your catalog is ready when you are.
          </p>
          {expired && (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-danger-soft p-4 text-sm text-danger"
            >
              Your session has expired. Sign in again to continue.
            </p>
          )}
          <form
            onSubmit={(event) => void submit(event)}
            noValidate
            className="mt-8 space-y-5"
          >
            <fieldset disabled={pending} className="space-y-5">
              <legend className="sr-only">Sign in</legend>
              <FormField id="username" label="Username" error={errors.username}>
                {(attributes) => (
                  <Input
                    {...attributes}
                    name="username"
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Enter your username"
                  />
                )}
              </FormField>
              <FormField id="password" label="Password" error={errors.password}>
                {(attributes) => (
                  <Input
                    {...attributes}
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                  />
                )}
              </FormField>
            </fieldset>
            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? 'Signing in…' : 'Sign in'}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Button>
          </form>
          <div className="mt-8 rounded-xl border border-line bg-white p-4 text-sm">
            <p className="font-semibold">Take a look around</p>
            <p className="mt-1 text-muted">
              Use the public DummyJSON demo account.
            </p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
              <dt className="text-muted">Username</dt>
              <dd className="font-mono">emilys</dd>
              <dt className="text-muted">Password</dt>
              <dd className="font-mono">emilyspass</dd>
            </dl>
            <Button
              variant="ghost"
              className="mt-3 min-h-9 px-0 py-1 text-xs text-brand"
              disabled={pending}
              onClick={() => {
                setUsername('emilys');
                setPassword('emilyspass');
              }}
            >
              Fill demo credentials
              <ArrowRight aria-hidden="true" className="h-3 w-3" />
            </Button>
          </div>
          <p className="mt-6 text-xs leading-relaxed text-muted">
            This is a demo. Product changes are kept during your current session
            and reset on page refresh.
          </p>
        </div>
      </section>
    </main>
  );
}
