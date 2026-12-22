// Elenco fixo do canal + família e deuses para o kit de poderes
import { HEROI, POVO, MED, ENF } from "../../coracao/web/elenco.js";
export { POVO, MED, ENF };
// Tyk sem boné: cabelo castanho curto
const { cap, capBadge, ...semBone } = HEROI.base;
export const TYK = { ...semBone, hat: "hair", hair: "#5a3418" };
export const KAIRO = { jacket: "#6a3fb5", pants: "#4a2a85", boots: "#241726", skin: "#ffe2c2", hat: "spiky", hair: "#2ec4b6", band2: "#e63946", sash: "#FFD21F" };
export const MAE = { jacket: "#e76f51", pants: "#3b3f52", boots: "#4a3426", dress: "#e76f51", hat: "hair", hair: "#5a3b2a", skin: "#f5c9a0" };
export const PAI = { jacket: "#52796f", pants: "#3b3f52", boots: "#3a2a20", hat: "hair", hair: "#3a2314", moustache: "#3a2314", skin: "#f5c9a0", build: "stout" };
export const VO = { jacket: "#b5838d", pants: "#6d597a", boots: "#4a3426", dress: "#b5838d", hat: "hair", hair: "#dcdcdc", skin: "#ecd0b6" };
const robes = ["#fff7e0", "#e9f2ff", "#fff0f0"], barbas = ["#f4f4f4", "#ffd166", "#c9c9c9"], peles = ["#ecd0b6", "#c99067", "#ffe2c2"];
export const DEUS = (i) => ({ jacket: robes[i % 3], pants: robes[i % 3], boots: "#d4a017", dress: robes[i % 3], hat: "hair", hair: barbas[i % 3], moustache: barbas[i % 3], skin: peles[i % 3], build: i % 2 ? "stout" : "adult" });
export const PROF = { jacket: "#8d6e63", pants: "#4e342e", boots: "#3a2a20", hat: "hair", hair: "#9a9aa6", moustache: "#5a5a66", skin: "#ecd0b6", build: "stout" };
export const VILAO = { ...PROF, jacket: "#241726", pants: "#241726", cape: "#6a0dad", boots: "#6a0dad" };
export const PROFA = { jacket: "#6d9dc5", pants: "#3b3f52", boots: "#3a2a20", dress: "#6d9dc5", hat: "hair", hair: "#8c4a2f", skin: "#f5c9a0" };
export const CLONE = { ...TYK, jacket: "#3b78d8" };
export const ELENCO = { profa: PROFA, clone: CLONE, tyk: TYK, kairo: KAIRO, mae: MAE, pai: PAI, vo: VO, prof: PROF, vilao: VILAO, tykcapa: { ...TYK, cape: "#e63946" }, kairocapa: { ...KAIRO, cape: "#2E86F0" } };
