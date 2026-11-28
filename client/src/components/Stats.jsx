export default function Stats({ stats }) {
  const items = [
    { icon: '📌', value: stats.total, label: 'Annonces au total' },
    { icon: '🔎', value: stats.lost, label: 'Objets perdus' },
    { icon: '✨', value: stats.found, label: 'Objets trouvés' }
  ];
  return (
    <section className="stats" aria-label="Résumé des annonces">
      {items.map((item) => (
        <div className="stat-card" key={item.label}>
          <span className="stat-icon">{item.icon}</span>
          <div><strong>{item.value}</strong><span>{item.label}</span></div>
        </div>
      ))}
    </section>
  );
}
