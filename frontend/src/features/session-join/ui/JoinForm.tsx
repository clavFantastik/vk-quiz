'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/shared/ui/input';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { joinSchema, JoinFormData } from '../model/schemas';

export function JoinForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JoinFormData>({ resolver: zodResolver(joinSchema) });

  const onSubmit = (data: JoinFormData) => {
    setError(null);
    router.push(`/join/${data.code}`);
  };

  return (
    <Card className="p-6 shadow-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="code" className="block text-sm font-medium mb-2">
            Код комнаты
          </label>
          <Input
            id="code"
            {...register('code')}
            placeholder="ABC123"
            className="text-center text-2xl tracking-widest uppercase"
            maxLength={6}
          />
          {errors.code && <p className="text-red-500 text-sm mt-1">{errors.code.message}</p>}
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white">
          Войти в комнату
        </Button>
      </form>
    </Card>
  );
}
