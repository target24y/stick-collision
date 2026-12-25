// The voice of a fighter somebody made. Lines from the common list have been recorded by four voices; anything else is
// a subtitle, or, if the player asks for it, read by a voice that is already installed on the device. Nothing is sent anywhere.
import { say, voiced, openPack } from './speech.js';
import { said } from '../game/format.js';
import { save } from '../core/save.js';
/** Only voices that work without a connection: some browsers offer others that post every sentence to a server. */
export const localVoice = () => { try { return speechSynthesis.getVoices().find(v => v.localService && /^en/i.test(v.lang)) || null; } catch { return null; } };
export const prepare = () => openPack('workshop');
/** Is there a recording for this line in this voice? */
export const recorded = (spec, kind) => { const v = spec.style.voice, id = said(spec.lines[kind]); return voiced('workshop') && id && v !== 'none' && v !== 'device' ? `workshop/${v}.${id}` : null; };
/** kind: enter, win or ult. force: also when remarks are turned off, for the Workshop's own Listen button. */
export function utter(spec, kind, small = true, force) {
  const text = spec.lines[kind]; if (!text || !force && !save.settings.barks) return null; const key = recorded(spec, kind);
  return say(key, { small, line: { pack: 'workshop', id: key ? key.slice(9) : '', who: spec.uid, as: [spec.name, spec.look.main], text, plain: 1, device: spec.style.voice === 'device' && !key ? localVoice() : null } });
}
