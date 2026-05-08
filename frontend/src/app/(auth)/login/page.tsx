import { LoginForm } from '@/features/auth/ui/LoginForm';

export default function LoginPage() {
  return (
    <div className="bg-white rounded-2xl shadow-2xl p-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          КвизПлатформа
        </h1>
        <p className="text-slate-600 mt-2">Войдите в аккаунт</p>
      </div>
      <LoginForm />
    </div>
  );
}
