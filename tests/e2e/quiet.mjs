/* ============================================================
   QUIET.MJS — Les tests navigateur ne parlent pas à voix haute.
   --mute-audio coupe les MP3, mais la synthèse vocale passe par le
   système (macOS) : chaque énoncé est donc lancé à volume nul. Les
   appels, événements et durées restent réels, seuls les haut-parleurs
   se taisent.
   ============================================================ */

const SILENT_SPEECH = `(() => {
  const synth = window.speechSynthesis;
  if (!synth) return;
  const speak = synth.speak.bind(synth);
  synth.speak = utterance => { try { utterance.volume = 0; } catch { /* énoncé simulé */ } return speak(utterance); };
})();`;

/** Rend muets tous les contextes et pages créés par ce navigateur. */
export function quiet(browser) {
  const newContext = browser.newContext.bind(browser);
  const newPage = browser.newPage.bind(browser);
  browser.newContext = async (...args) => { const context = await newContext(...args); await context.addInitScript(SILENT_SPEECH); return context; };
  browser.newPage = async (...args) => { const page = await newPage(...args); await page.context().addInitScript(SILENT_SPEECH); return page; };
  return browser;
}
