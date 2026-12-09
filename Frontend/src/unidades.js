const formatoNumero = (valor) => valor.toLocaleString('es-CO', { maximumFractionDigits: 3 });

export function escalarPotencia(kilovatios) {
  const magnitud = Math.abs(kilovatios);
  if (magnitud >= 1) return { valor: kilovatios, unidad: 'kW', factor: 1 };
  if (magnitud >= 0.001 || magnitud === 0) return { valor: kilovatios * 1000, unidad: 'W', factor: 1000 };
  return { valor: kilovatios * 1_000_000, unidad: 'mW', factor: 1_000_000 };
}

export function escalarEnergia(kilovatiosHora) {
  const magnitud = Math.abs(kilovatiosHora);
  if (magnitud >= 1) return { valor: kilovatiosHora, unidad: 'kWh', factor: 1 };
  if (magnitud >= 0.001 || magnitud === 0) return { valor: kilovatiosHora * 1000, unidad: 'Wh', factor: 1000 };
  return { valor: kilovatiosHora * 1_000_000, unidad: 'mWh', factor: 1_000_000 };
}

export function formatearPotencia(kilovatios) {
  const escala = escalarPotencia(kilovatios);
  return `${formatoNumero(escala.valor)} ${escala.unidad}`;
}

export function formatearEnergia(kilovatiosHora) {
  const escala = escalarEnergia(kilovatiosHora);
  return `${formatoNumero(escala.valor)} ${escala.unidad}`;
}

export { formatoNumero };
