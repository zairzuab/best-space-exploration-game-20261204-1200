// Shared tuning and the six resource channels; every channel powers a different decision.
export const RESOURCES = [
  ['fuel','FUEL','◈','#f5c58c'], ['energy','ENERGY','ϟ','#89e8f0'],
  ['minerals','MINERALS','⬡','#c4d1e5'], ['crystals','CRYSTALS','◇','#bb9eff'],
  ['data','RESEARCH','⌁','#7db8ff'], ['artifacts','ARTIFACTS','⟐','#f5d18e']
];
export const UPGRADES = {
  scanner: { title:'Echo scanner', detail:'Faster scans. Tier II reads the ancient veil.', costs:[22,3,4] },
  engines: { title:'Slipstream drive', detail:'22% less jump fuel per level. Tier II reaches the Heart.', costs:[30,4,8] },
  storage: { title:'Fold-space hold', detail:'+60 mineral capacity and +40 fuel capacity per level.', costs:[18,2,4] },
  hull: { title:'Lattice hull', detail:'+35 hull capacity; restores hull on installation.', costs:[24,3,4] }
};
export const SAVE_KEY = 'voidwalker.echoes.v1';
export const VERSION = 1;
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
