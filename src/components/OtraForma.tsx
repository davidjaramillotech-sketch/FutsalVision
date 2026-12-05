import { senalesDe } from "@/domain/senales";

/** La misma lección dicha de otra manera: qué reconocer y qué hacer. */
export function OtraForma({ id }: { id: string }) {
  const senales = senalesDe(id);
  if (senales.length === 0) return null;
  return (
    <div className="mt-6 max-w-prose">
      <h3 className="text-lg font-semibold">De otra forma: si ves esto, haz esto</h3>
      <ul className="mt-2 space-y-2">
        {senales.map((s) => (
          <li key={s.si} className="rounded-(--radius-control) border-2 border-borde bg-linea px-4 py-3">
            <p className="text-grada-suave">
              <span className="font-semibold">Si:</span> {s.si}
            </p>
            <p>
              <span className="font-semibold">Haz:</span> {s.haz}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
