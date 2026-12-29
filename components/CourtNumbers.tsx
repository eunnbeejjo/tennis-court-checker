// 이름을 "앞글자 + 번호 + 뒷글자"로 나눕니다. "야외1" -> 야외/1, "3층" -> 3/층
function split(label: string) {
  const m = label.match(/^(\D*)(\d+)(\D*)$/);
  return m && { prefix: m[1], n: Number(m[2]), suffix: m[3] };
}

// 이어지는 번호는 "3~12", "1~3층", "야외1~4"처럼 묶어서 짧게 만듭니다.
export function toRanges(courts: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < courts.length; ) {
    const first = split(courts[i]);
    let j = i;
    while (first && j + 1 < courts.length) {
      const next = split(courts[j + 1]);
      const continues =
        next?.prefix === first.prefix &&
        next.suffix === first.suffix &&
        next.n === first.n + (j + 1 - i);
      if (!continues) break;
      j++;
    }
    const count = j - i + 1;
    const plain = !first?.prefix && !first?.suffix;
    if (first && count >= (plain ? 4 : 3)) {
      out.push(
        `${first.prefix}${first.n}~${first.n + count - 1}${first.suffix}`
      );
    } else {
      out.push(...courts.slice(i, j + 1));
    }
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
          <span className="sr-only">, </span>
        </span>
      ))}
    </span>
  );
}
