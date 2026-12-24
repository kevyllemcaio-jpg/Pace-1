// Parte 1 do vídeo (blocos 0–51) — render em paralelo; emendar com as outras partes.
import { config as base, criarAcademia } from './academia-base.js';
export const config = { ...base };
export function criar(ctx) { return criarAcademia(ctx, 0, 52); }
