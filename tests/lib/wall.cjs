// Geht zur Kommandozentrale, klickt sie an und wählt einen Reiter. jobs: rechts auf das Auftragsfeld klicken
module.exports = async (p, tab, jobs) => {
  if (!await p.evaluate(() => document.getElementById('term').hidden)) { await p.keyboard.press('Tab'); await p.waitForFunction(() => document.getElementById('term').hidden); }
  await p.evaluate(x => { const d = datapunk; Object.assign(d.pl, { yaw: 0, pitch: -.06 }); d.pl.p.x = x; d.pl.p.z = 2.3; }, jobs ? 2.9 : 1.85);
  await p.waitForFunction(j => datapunk.aim.kind === 'cmd' && datapunk.aim.reach && (datapunk.aim.p.x > 2.58) === !!j, jobs, { timeout: 60000 });
  await p.mouse.down(); await p.mouse.up(); await p.waitForSelector('#term.cmd .jump', { timeout: 60000 }); if (tab) { await p.click(`[data-a=ctab][data-k=${tab}]`); await p.waitForSelector(`[data-a=ctab][data-k=${tab}].on`); }
};
