export function MacrosBar({
  kcal,
  protein,
  fat,
  carbs,
}: {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}) {
  const total = Math.max(protein + fat + carbs, 1);
  const parts = [
    { key: "protein", label: "Белки", value: protein, className: "macros-protein" },
    { key: "fat", label: "Жиры", value: fat, className: "macros-fat" },
    { key: "carbs", label: "Углеводы", value: carbs, className: "macros-carbs" },
  ];

  return (
    <div className="macros-block">
      <div className="macros-head">
        <span className="font-extrabold">КБЖУ</span>
        <span className="muted">{kcal} ккал</span>
      </div>
      <div className="macros-bar" role="img" aria-label={`Белки ${protein} г, жиры ${fat} г, углеводы ${carbs} г`}>
        {parts.map((part) => (
          <span
            key={part.key}
            className={part.className}
            style={{ width: `${Math.max(6, (part.value / total) * 100)}%` }}
          />
        ))}
      </div>
      <div className="macros-legend">
        {parts.map((part) => (
          <span key={part.key}>
            <i className={part.className} />
            {part.label} {part.value} г
          </span>
        ))}
      </div>
    </div>
  );
}
