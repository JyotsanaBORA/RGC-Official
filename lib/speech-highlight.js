/**
 * Builds normalized cumulative timing offsets [0..1] for each spoken word token
 * in an advisor's script. When real acoustic segment timestamps (`speechTiming`)
 * are provided, each clause maps directly onto its measured [startSec..endSec]
 * window; otherwise it distributes smoothly across character + punctuation weights.
 */
function tokenizeSpeech(text) {
  if (!text) return [];
  const parts = String(text).trim().split(/(\s+)/);
  const tokens = [];
  let charPos = 0;

  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (!part) continue;
    if (/^\s+$/.test(part)) {
      if (tokens.length > 0) {
        tokens[tokens.length - 1].trailingSpace = ' ';
      }
      charPos += part.length;
      continue;
    }

    // Split em-dash compounds (e.g. "operations—managing") into two highlightable tokens without adding space
    const subParts = part.includes('—')
      ? part.split(/(?<=—)/).filter(Boolean)
      : [part];

    for (let s = 0; s < subParts.length; s += 1) {
      const word = subParts[s];
      tokens.push({
        word,
        startChar: charPos,
        trailingSpace: '',
      });
      charPos += word.length;
    }
  }
  return tokens;
}

function wordWeight(word) {
  const cleanLen = word.replace(/[^a-zA-Z0-9]/g, '').length;
  let pauseWeight = 0;
  if (/[.!?]["'”’]?$/.test(word)) pauseWeight = 5.5;
  else if (/[,:;—–-]$/.test(word)) pauseWeight = 2.5;
  return Math.max(2, cleanLen) + pauseWeight;
}

export function buildSpeechTimeline(text, speechTiming = null) {
  const tokens = tokenizeSpeech(text);
  if (tokens.length === 0) return [];

  if (
    speechTiming &&
    Number(speechTiming.durationSec) > 0 &&
    Array.isArray(speechTiming.segments) &&
    speechTiming.segments.length > 0
  ) {
    const dur = Number(speechTiming.durationSec);
    const out = new Array(tokens.length);
    let tokenCursor = 0;

    for (const seg of speechTiming.segments) {
      const endTarget = seg.endWord;
      let endIdx = -1;
      for (let i = tokenCursor; i < tokens.length; i += 1) {
        if (tokens[i].word === endTarget) {
          endIdx = i;
          break;
        }
      }
      if (endIdx < tokenCursor) {
        // If anchor lookup missed, fall back gracefully to weighted timeline
        return buildWeightedFallback(tokens);
      }

      const slice = tokens.slice(tokenCursor, endIdx + 1);
      const sliceTotal = slice.reduce((acc, t) => acc + wordWeight(t.word), 0) || 1;
      const segStart = Math.max(0, Math.min(1, seg.startSec / dur));
      const segEnd = Math.max(segStart, Math.min(1, seg.endSec / dur));
      const segSpan = segEnd - segStart;

      let acc = 0;
      for (let j = 0; j < slice.length; j += 1) {
        const w = wordWeight(slice[j].word);
        const startRatio = segStart + (acc / sliceTotal) * segSpan;
        acc += w;
        const endRatio = segStart + (acc / sliceTotal) * segSpan;
        out[tokenCursor + j] = {
          word: slice[j].word,
          trailingSpace: slice[j].trailingSpace,
          startChar: slice[j].startChar,
          startRatio,
          endRatio,
        };
      }
      tokenCursor = endIdx + 1;
    }

    if (tokenCursor === tokens.length) {
      return out;
    }
  }

  return buildWeightedFallback(tokens);
}

function buildWeightedFallback(tokens) {
  const totalWeight = tokens.reduce((acc, t) => acc + wordWeight(t.word), 0) || 1;
  const LEAD_PAD = 0.015;
  const TRAIL_PAD = 0.025;
  const span = 1 - LEAD_PAD - TRAIL_PAD;

  let elapsed = 0;
  return tokens.map((t) => {
    const startRatio = LEAD_PAD + (elapsed / totalWeight) * span;
    elapsed += wordWeight(t.word);
    const endRatio = LEAD_PAD + (elapsed / totalWeight) * span;
    return {
      word: t.word,
      trailingSpace: t.trailingSpace,
      startChar: t.startChar,
      startRatio,
      endRatio,
    };
  });
}

export function getActiveWordIndex(timeline, progressRatio) {
  if (!Array.isArray(timeline) || timeline.length === 0) return -1;
  const clamped = Math.max(0, Math.min(1, progressRatio));
  for (let i = 0; i < timeline.length - 1; i += 1) {
    if (clamped < timeline[i + 1].startRatio) return i;
  }
  return timeline.length - 1;
}

export function findWordIndexByChar(timeline, charIndex) {
  if (!Array.isArray(timeline) || timeline.length === 0 || charIndex < 0) return -1;
  let match = 0;
  for (let i = 0; i < timeline.length; i += 1) {
    if (timeline[i].startChar <= charIndex) match = i;
    else break;
  }
  return match;
}
