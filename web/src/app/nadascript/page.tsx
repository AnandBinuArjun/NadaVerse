import { SwaraNotationEditor } from '../../components/SwaraNotationEditor';
export const metadata = {
  title: 'NadaScript · NadaVerse',
  description: 'Write, practise and print Carnatic notation.',
};
export default function Studio() {
  return (
    <main className="mx-auto w-full max-w-7xl p-3 md:p-8">
      <SwaraNotationEditor standalone />
    </main>
  );
}
