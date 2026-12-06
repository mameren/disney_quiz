import QuizPage from '@/features/quiz/QuizPage';

export const metadata = { title: 'クイズ | Pocket Jiminy' };

export default function Page() {
  return (
    <div className="page-center">
      <QuizPage />
    </div>
  );
}
