import Link from "next/link";
import { BrandBar } from "@/components/BrandBar";

export default function NotFound() {
  return (
    <main className="phone">
      <BrandBar />
      <section className="card p-5">
        <h1 className="serif text-[32px]">Такой страницы нет</h1>
        <p className="muted mt-2">Можно вернуться на главную и собрать меню заново.</p>
        <Link href="/" className="btn mt-4 w-full">На главную</Link>
      </section>
    </main>
  );
}
