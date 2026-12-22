// Elenco (cores da marca Caiotyk: amarelo #FFD21F + azul #2E86F0)
const base = { jacket: "#2E86F0", pants: "#2b2d42", boots: "#e63946", skin: "#FFD21F", hat: "cap", cap: "#e63946", capBadge: "#FFD21F", hair: "#3a2314" };
export const HEROI = { base, capa: { ...base, cape: "#e63946" }, toalha: { ...base, jacket: "#ffffff", pants: "#9ad0ff", hat: null } };
export const ENF = { jacket: "#7fd1c7", pants: "#4fb3a7", boots: "#ffffff", dress: "#7fd1c7", hat: "hair", hair: "#3a2314", skin: "#f5c9a0" };
export const MED = { jacket: "#f4f6fb", pants: "#3b6fb6", boots: "#3a2a20", hat: "hair", hair: "#9a9aa6", moustache: "#6a6a76", skin: "#ecd0b6", build: "stout" };
const casacos = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9", "#d9a441", "#c25a7a"];
const peles = ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067", "#8b5a3c"];
export const POVO = (i) => (i % 3 === 1
  ? { jacket: casacos[i % 8], pants: "#3b3f52", boots: "#4a3426", dress: casacos[(i + 3) % 8], hat: "hair", hair: ["#3a2314", "#d9a441", "#1e1414"][i % 3], skin: peles[i % 5] }
  : { jacket: casacos[i % 8], pants: "#3b3f52", boots: "#4a3426", hat: i % 3 ? "hair" : "cap", cap: "#e2453c", hair: ["#3a2314", "#5a3b2a", "#1e1414"][i % 3], skin: peles[i % 5], build: i % 5 === 0 ? "kid" : "adult" });
