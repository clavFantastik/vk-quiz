import { JoinForm } from '@/features/session-join/ui/JoinForm';

export default function JoinPage() {
  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Присоединиться к викторине</h1>
        <p className="text-muted-foreground">Введите код комнаты для участия</p>
      </div>
      <JoinForm />
    </div>
  );
}
