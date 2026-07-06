'use strict';
const VoiceCraftSpeech = (() => {
  let voices = [];
  let chunks = [];
  let currentIndex = 0;
  let isSpeaking = false;
  let isPaused = false;
  let activeUtterance = null;
  let onState = () => {};
  let onChunk = () => {};
  let onProgress = () => {};

  function loadVoices(callback) {
    const update = () => {
      voices = speechSynthesis.getVoices();
      callback?.(voices);
    };
    speechSynthesis.onvoiceschanged = update;
    update();
    let attempts = 0;
    const id = setInterval(() => {
      update();
      if (voices.length || ++attempts > 20) clearInterval(id);
    }, 250);
  }

  function splitText(text) {
    const sentences = text.replace(/\s+/g, ' ').trim().match(/[^.!?।。！？]+[.!?।。！？]?/g) || [];
    const output = [];
    let buffer = '';
    for (const sentence of sentences) {
      if ((buffer + ' ' + sentence).trim().length > 240 && buffer) {
        output.push(buffer.trim());
        buffer = sentence;
      } else buffer = `${buffer} ${sentence}`.trim();
    }
    if (buffer) output.push(buffer.trim());
    return output.length ? output : [text.trim()];
  }

  function makeUtterance(text, settings) {
    const u = new SpeechSynthesisUtterance(text);
    const voice = voices[Number(settings.voiceIndex)];
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    else u.lang = settings.lang || 'en-US';
    u.rate = Number(settings.rate || 1);
    u.pitch = Number(settings.pitch || 1);
    u.volume = Number(settings.volume ?? 1);
    return u;
  }

  function speak(text, settings, startIndex = 0) {
    stop();
    chunks = splitText(text);
    currentIndex = startIndex;
    isSpeaking = true;
    isPaused = false;
    onState({ state: 'active', message: `Speaking chunk ${currentIndex + 1} of ${chunks.length}` });
    speakCurrent(settings);
  }

  function speakCurrent(settings) {
    if (!isSpeaking || currentIndex >= chunks.length) {
      complete();
      return;
    }
    const text = chunks[currentIndex];
    activeUtterance = makeUtterance(text, settings);
    onChunk({ text, index: currentIndex, total: chunks.length });
    onProgress(Math.round((currentIndex / chunks.length) * 100));
    activeUtterance.onend = () => {
      currentIndex += 1;
      onProgress(Math.round((currentIndex / chunks.length) * 100));
      setTimeout(() => speakCurrent(settings), 120);
    };
    activeUtterance.onerror = e => {
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      isSpeaking = false;
      onState({ state: 'error', message: `Speech error: ${e.error}` });
    };
    speechSynthesis.speak(activeUtterance);
  }

  function pause() {
    if (!isSpeaking) return;
    speechSynthesis.pause();
    isPaused = true;
    onState({ state: 'warn', message: 'Paused' });
  }

  function resume() {
    if (!isSpeaking) return;
    speechSynthesis.resume();
    isPaused = false;
    onState({ state: 'active', message: `Resumed chunk ${currentIndex + 1} of ${chunks.length}` });
  }

  function stop() {
    speechSynthesis.cancel();
    isSpeaking = false;
    isPaused = false;
    activeUtterance = null;
    onProgress(0);
  }

  function complete() {
    isSpeaking = false;
    isPaused = false;
    activeUtterance = null;
    onProgress(100);
    onState({ state: 'ready', message: 'Done speaking' });
  }

  function googleTtsUrl(text, lang) {
    return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(text.slice(0, 200))}`;
  }

  return {
    loadVoices,
    voices: () => voices,
    splitText,
    speak,
    pause,
    resume,
    stop,
    googleTtsUrl,
    setCallbacks(callbacks) {
      onState = callbacks.onState || onState;
      onChunk = callbacks.onChunk || onChunk;
      onProgress = callbacks.onProgress || onProgress;
    },
    getState: () => ({ isSpeaking, isPaused, currentIndex, total: chunks.length })
  };
})();
