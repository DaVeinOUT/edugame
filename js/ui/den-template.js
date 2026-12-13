// Static scene. All profile-dependent content is inserted as text by the screen.
export const DEN_TEMPLATE = `
  <header>
    <div class="den-title"><button id="back" aria-label="Retour à l’accueil"></button><h1>Chez Kaya</h1></div>
    <div class="den-levels" role="group" aria-label="Niveau de Kaya">
      <button data-level="1" aria-pressed="false"><span>1</span>Vivant</button>
      <button data-level="2" aria-pressed="false"><span>2</span>Attachant</button>
      <button data-level="3" aria-pressed="true"><span>3</span>Compagnon</button>
    </div>
    <div class="tools">
      <button id="sound" aria-pressed="true" aria-label="Son dans la tanière" title="Son dans la tanière"></button>
      <button id="settings" aria-label="Réglages et aide" title="Réglages et aide"></button>
    </div>
  </header>
  <div class="den-stage">
    <div class="alcove" aria-hidden="true"></div>
    <div class="floor"></div>
    <div class="window" aria-hidden="true">
      <div class="outside">
        <img data-img="soleil" class="sun" alt=""><img data-img="lune" class="moon" alt="">
        <img data-img="nuage" class="cloud" alt="">
        <img data-img="montagne" class="peak" alt="">
        <img data-img="foret" class="trees" alt="">
        <img data-img="sapin" class="pine" alt="">
      </div>
      <img data-img="fleur" class="flower" alt="">
      <img data-img="champignon" class="mushroom" alt="">
    </div>
    <div class="den-collection">
      <div id="cards" role="group" aria-label="Choisir ma carte préférée"></div>
      <span id="shelfTitle">Ma carte préférée</span>
    </div>
    <div class="mat" aria-hidden="true"><i></i></div>
    <button id="kaya" aria-label="Caresser Kaya">
      <img id="fallback" alt="" data-img="idle-face">
    </button>
    <div id="surprise" aria-hidden="true"></div>
    <div class="saying"><button id="repeat" hidden aria-label="Réécouter le son"></button><p id="den-caption" role="status">Coucou !</p></div>
    <span id="render" aria-live="polite">Kaya se réveille…</span>
  </div>
  <section class="console" aria-label="Jouer avec Kaya">
    <div id="actions"></div>
    <div id="reading" hidden>
      <button id="leave">Retour</button>
      <button id="hear">Écouter</button>
      <div id="answers"></div>
    </div>
    <p id="tip"></p>
  </section>

<dialog aria-labelledby="heading">
 <form method="dialog"><button class="close" aria-label="Fermer">×</button></form>
 <h2 id="heading">Dans la tanière</h2>
 <p><b>1 · Vivant</b> Déplace ton doigt autour de Kaya. Observe ses oreilles, sa respiration et sa queue de profil.</p>
 <p><b>2 · Attachant</b> Caresse sa tête, envoie le papillon ou propose une sieste. Retouche Kaya pour le réveiller.</p>
 <p><b>3 · Compagnon</b> Choisis une carte sur l’étagère et joue avec lui. « Je reviens » rejoue les retrouvailles. Après une caresse ou un jeu, son accueil change.</p>
 <div class="options">
  <label><input id="still" type="checkbox"> Mouvements réduits</label>
  <label><input id="sounds" type="checkbox" checked> Petits sons de Kaya</label>
 </div>
 <p id="details"></p>
 <p id="memory" role="status"></p>
 <button id="clear">Oublier ma carte et mon jeu</button>
</dialog>
`;
