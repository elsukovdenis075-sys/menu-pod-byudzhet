import Link from "next/link";

export default function NotFound() {
  return (
    <main className="site">
      <section className="card mx-auto max-w-xl p-5">
        <h1 className="serif text-[32px]">Такой страницы нет</h1>
        <Link href="/" className="btn mt-4">На главную</Link>
      </section>
    </main>
  );
}
