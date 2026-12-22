import { units } from '../../data/demo';
import type { Patient } from '../../types';
import { getMetrics } from './selectors';

export default function UnitNetwork({
  patients,
  unitId,
  onSelect,
}: {
  patients: Patient[];
  unitId: string;
  onSelect: (unitId: string) => void;
}) {
  const nodes = [
    { id: 'all', name: 'Todas as unidades', people: patients },
    ...units.map((unit) => ({
      id: unit.id,
      name: unit.short,
      people: patients.filter((p) => p.unitId === unit.id),
    })),
  ];
  return (
    <section className="network" aria-labelledby="network-heading">
      <div className="network-heading">
        <h2 id="network-heading">Acompanhamento em dia, por unidade</h2>
        <p>Escolha um círculo para ver só aquela unidade.</p>
      </div>
      <div className="network-map">
        <svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 330L160 200L430 130L680 265L890 140L1000 20M430 130L520 0M680 265L620 400" />
        </svg>
        {nodes.map((node) => {
          const metrics = getMetrics(node.people);
          const waiting = metrics.total - metrics.upToDate;
          return (
            <button
              key={node.id}
              className={`node node-${node.id}`}
              aria-pressed={unitId === node.id}
              onClick={() => onSelect(node.id)}
            >
              <strong>{metrics.total ? `${Math.round(metrics.rate)}%` : '–'}</strong>
              <span>{node.name}</span>
              <small>
                {waiting} de {metrics.total} com pendência
              </small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
