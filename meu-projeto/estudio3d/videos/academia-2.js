// Parte 2 do vídeo (blocos 52–103) — render em paralelo; emendar com as outras partes.
import { config as base, criarAcademia } from './academia-base.js';
export const config = { ...base };
export function criar(ctx) { return criarAcademia(ctx, 52, 104); }
