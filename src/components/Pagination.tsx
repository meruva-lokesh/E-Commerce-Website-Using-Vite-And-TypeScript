type Props = { page: number; pageSize: number; total: number; onPage: (p: number) => void };
export default function Pagination({ page, pageSize, total, onPage }: Props) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const prev = () => onPage(Math.max(1, page - 1));
  const next = () => onPage(Math.min(pages, page + 1));
  return (
    <div className="row" style={{ justifyContent: "center", marginTop: "1rem" }}>
      <button className="btn" onClick={prev} disabled={page === 1}>Prev</button>
      <div style={{ padding: "0 .75rem" }}>Page {page} of {pages}</div>
      <button className="btn" onClick={next} disabled={page === pages}>Next</button>
    </div>
  );
}