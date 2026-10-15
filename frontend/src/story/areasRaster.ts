/**
 * Imagen precalculada del ESQUEMA VISUAL PROVISIONAL de presencia indígena (solo vista local de revisión).
 *
 * Por qué una imagen: una máscara SVG sobre un grupo transformado obliga al navegador a recomponer una capa fuera de pantalla en cada cuadro
 * del zoom. Aquí las manchas y el borde suave se calculan UNA vez por tamaño de mapa y después solo se transforma una imagen.
 *
 * Esto es composición gráfica, no cartografía: los núcleos son los mismos óvalos sin respaldo del prototipo, y el borde se difumina hacia el
 * contorno actual únicamente para que el degradado no flote sobre el océano. No indica que ninguna presencia terminara en ese contorno, no
 * codifica población ni influencia (la opacidad es uniforme) y no asocia ninguna mancha a un pueblo ni a una región.
 */
export interface RasterLobe {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rot: number;
  /** Índice de tono (distingue zonas entre sí; no es un dato). */
  tint: number;
}

/** Caída del degradado: núcleo suave que llega a cero sin borde (igual que el degradado vectorial de respaldo). */
export const BLOB_STOPS: Array<[number, number]> = [[0, 0.44], [0.22, 0.38], [0.45, 0.23], [0.68, 0.09], [1, 0]];

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** `null` si el entorno no ofrece canvas (pruebas con jsdom, navegadores muy antiguos): se usa el dibujo vectorial. */
export function renderAreasImage(lobes: RasterLobe[], landPath: string, width: number, height: number, blurPx: number, tints: string[]): string | null {
  try {
    if (!lobes.length || !landPath || width < 2 || height < 2 || typeof document === 'undefined' || /jsdom/i.test(navigator.userAgent) || typeof Path2D === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = Math.round(width);
    c.height = Math.round(height);
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    for (const l of lobes) {
      const [r, g, b] = hexToRgb(tints[l.tint % tints.length]!);
      ctx.save();
      ctx.translate(l.cx, l.cy);
      ctx.rotate((l.rot * Math.PI) / 180);
      ctx.scale(l.rx, l.ry);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      for (const [o, a] of BLOB_STOPS) grad.addColorStop(o, `rgba(${r},${g},${b},${a})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Borde suave: solo se conserva lo que cae sobre la silueta (difuminada), con caída gradual hacia el océano
    const land = new Path2D(landPath);
    const mask = document.createElement('canvas');
    mask.width = c.width;
    mask.height = c.height;
    const m = mask.getContext('2d');
    if (!m) return null;
    m.fillStyle = '#fff';
    if (typeof (m as { filter?: string }).filter === 'string') {
      m.filter = `blur(${blurPx}px)`;
      m.fill(land, 'evenodd');
    } else {
      // Sin filtros de canvas (p. ej. Safari): trazos anchos y casi transparentes bajo el relleno suavizan el borde
      m.strokeStyle = '#fff';
      m.lineJoin = 'round';
      for (let i = 6; i >= 1; i--) { m.globalAlpha = 0.16; m.lineWidth = (blurPx * 2 * i) / 3; m.stroke(land); }
      m.globalAlpha = 1;
      m.fill(land, 'evenodd');
    }
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask, 0, 0);
    return c.toDataURL('image/png');
  } catch {
    return null;
  }
}
