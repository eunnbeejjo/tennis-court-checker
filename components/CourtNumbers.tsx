// 이어지는 번호가 4개 이상이면 "3~12"처럼 묶어서 짧게 만듭니다.
export function toRanges(courts: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < courts.length; ) {
    let j = i;
    while (
      j + 1 < courts.length &&
      Number(courts[j + 1]) === Number(courts[j]) + 1
    )
      j++;
    if (j - i >= 3) out.push(`${courts[i]}~${courts[j]}`);
    else out.push(...courts.slice(i, j + 1));
    i = j + 1;
  }
  return out;
}

export default function CourtNumbers({
  open,
  courtCount,
  className = "",
}: {
  open: string[];
  courtCount: number;
  className?: string;
}) {
  if (open.length === courtCount) {
    return <span className={className}>전체</span>;
  }
  return (
    <span className={`flex flex-wrap ${className}`}>
      {toRanges(open).map((label) => (
        <span key={label}>
          {label}
          <span className="sr-only">번 </span>
        </span>
      ))}
    </span>
  );
}
