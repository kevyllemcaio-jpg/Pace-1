// Parte 3 do vídeo (blocos 104–151) — render em paralelo; emendar com as outras partes.
import { config as base, criarAcademia } from './academia-base.js';
export const config = { ...base };
export function criar(ctx) { return criarAcademia(ctx, 104, 152); }
