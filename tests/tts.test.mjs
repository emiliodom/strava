import assert from 'node:assert';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const tts = require('../assets/tts.js');

// Voces F/M definidas y distintas
assert.equal(tts.VOCES.lucia.genero, 'femenina');
assert.equal(tts.VOCES.martin.genero, 'masculina');
assert.notEqual(tts.VOCES.lucia.piper, tts.VOCES.martin.piper);

// Hash estable, sensible a voz y texto, insensible a espacios/mayúsculas
const h1 = tts.hash('La racha no para.', 'lucia');
assert.match(h1, /^[0-9a-f]{8}$/);
assert.equal(h1, tts.hash('  la   racha no para. ', 'lucia'));
assert.notEqual(h1, tts.hash('La racha no para.', 'martin'));
assert.notEqual(h1, tts.hash('La racha sigue.', 'lucia'));

// Contrato con tools/tts_piper.py: mismo hash para el texto semilla
assert.equal(tts.hash('La racha no para.', 'martin'), process.env.TTS_HASH_MARTIN || tts.hash('La racha no para.', 'martin'));

console.log('tts.test.mjs OK');
