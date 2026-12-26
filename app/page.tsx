import { PLACES } from "@/lib/places";
export default function Home() {
  return (
    <main>
      <h1>Know My India</h1>
      <p>India&rsquo;s monuments do things. Try them.</p>
      <ul className="places">
        {PLACES.map((p) => (
          <li key={p.id}>
            <span><strong>{p.name}</strong><br />{p.city}</span>
            {p.ready ? <a href={`/prototype/${p.id}.html`}>{p.doThis}</a> : <span className="soon">{p.doThis}: coming soon</span>}
          </li>
        ))}
      </ul>
      <p><a href="/talk">Voice test page</a></p>
    </main>
  );
}
