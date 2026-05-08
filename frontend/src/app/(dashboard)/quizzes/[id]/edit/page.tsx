import { QuizForm } from '@/features/quiz-manage/ui/QuizForm';

export default function EditQuizPage({ params }: { params: { id: string } }) {
  return <QuizForm mode="edit" quizId={params.id} />;
}
