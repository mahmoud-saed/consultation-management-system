export default function AISummary({ raw }) {
  if (!raw) return null;

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return <div className="summary-card"><p>{raw}</p></div>;
  }

  return (
    <div className="summary-card">
      {data.summary && (
        <>
          <h4>Summary</h4>
          <p>{data.summary}</p>
        </>
      )}

      {data.possible_causes?.length > 0 && (
        <>
          <h4>Possible Causes</h4>
          <ul>
            {data.possible_causes.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </>
      )}

      {data.next_steps?.length > 0 && (
        <>
          <h4>Next Steps</h4>
          <ul>
            {data.next_steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </>
      )}

      {data.red_flags?.length > 0 && (
        <>
          <h4 className="red-flags">Red Flags</h4>
          <ul className="red-flags">
            {data.red_flags.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
