// =====================================================================
//  INTERRUPTOR DE MODELOS (Seba 24-12). Para que un héroe vuelva a su
//  dibujo anterior, escribe su clave en la lista y arma el juego de nuevo:
//    const MODELOS_BASE = ['kaio', 'rin'];
//  Solo cambia el dibujo; habilidades y números quedan iguales.
//  Claves de los 55 héroes rehechos:
//    beast (Su'rulfar) maidas monh biteroi ash driiar
//    vatrius gaia zeal kaio bipper rin rasho kiro tenebris trelgon
//    lire takichi jurgen vario lei aethar pippin bambaa kazaro ora eliza
//    azka shai ann aldor nigromante (Karilthal) aracnida golagore smok
//    zinro juice zeek nymora miller ton arkion ikik hamsa reuk hazak om
//    legios maya ronin henrik buki anya clare fatum
// =====================================================================
const MODELOS_BASE = [];
const aBase = (h) => MODELOS_BASE.includes(h);
// Takichi tiene tres modelos (Seba 24-12): 'ninja' = el de lola_123 rehecho · 'encapuchado' = el del overhaul, con dos sables.
// Con 'takichi' en MODELOS_BASE vuelve el de lola_123 tal como era.
const TAKICHI_MODELO = 'ninja';
const takNinja = TAKICHI_MODELO === 'ninja' || aBase('takichi');
