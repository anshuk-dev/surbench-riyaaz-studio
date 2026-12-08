# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + TypeScript + Web Audio API (100% browser-synthesized audio, offline-capable after build, zero paid APIs or external audio dependencies)

## Users

Vocalists, instrumentalists, and percussion learners practicing Indian classical music (Hindustani & Carnatic) during daily *riyaaz* sessions or informal accompaniment in a desktop or mobile browser.

## Product Purpose

Deliver a complete, completely free Indian classical music *riyaaz* and accompaniment studio in the browser—bringing together multi-string Tanpura drones, realistic synthesized Tabla *taals*, Harmonium *lehra*/manual keyboard, interactive Swarmandal harp, Manjeera rhythm bells, Raga & microtonal *shruti* tuning, live microphone pitch detection, master/instrument FX, and session recording with zero paywalls, subscriptions, or feature gating.

## Positioning

- **100% free and self-contained:** Every instrument, raga, taal, pitch meter, FX rack, and recorder runs locally in the browser with Web Audio API synthesis—no "Standard vs. Pro" paywalls, no cloud lock-in, and no paid sample libraries.
- **Tactile riyaaz control:** Independent per-instrument transport, volume/mute, pitch/shruti fine-tuning, tap tempo, and automatic progressive BPM ramping across *taal* cycles.

## Operating Context

- Musicians practice seated with a laptop, tablet, or phone nearby, often glancing at the screen mid-phrase to check pitch accuracy (*Sa–Re–Ga–Ma–Pa–Dha–Ni* + cents meter), cycle beat position (*sam* / *tali* / *khali* matras), or adjust BPM/scale (*Kharaj* / *Safed* / *Kali* pitch) quickly.
- Sessions are saved locally in browser storage (`localStorage`) so practice configurations (raga, taal, BPM, tuning, instrument levels, FX) reload instantaneously.

## Capabilities and Constraints

- **Accompaniment & Manual Play Instruments (all free, synthesized via Web Audio API):**
  - **Tanpura:** Multiple timbral presets (e.g., Male/Female/Bass/Rich Harmonics), dual-tanpura support, customizable 4/5-string tuning (*Pa–Sa–Sa–Sa*, *Ma–Sa–Sa–Sa*, *Ni–Sa–Sa–Sa*, etc.), per-string gain and pluck timing/duration.
  - **Tabla:** Realistic synthesized *bayan* (bass) and *dayan* (treble) *bols* (*Dha, Dhin, Na, Tin, Ta, Ge, Ke, Tirakita*) driven by a high-precision Web Audio lookahead scheduler across classic *taals* (Teental, Ektaal, Jhaptaal, Rupak, Dadra, Keherwa, Adi, Bhajani, Chautaal, Deepchandi, etc.) with live *theka* beat tracker.
  - **Harmonium:** Reed-organ synthesis supporting both automated *lehra* / melodic cycle playback in the selected raga and interactive playable keyboard with octave & scale transposition.
  - **Swarmandal:** Multi-string interactive harp tuned automatically to the active raga's *aroha/avaroha* notes—playable by strumming/plucking across strings or triggered in background accompaniment.
  - **Manjeera:** Metallic bell/cymbal chimes locked to the *taal* meter (*sam*, *tali*, *khali* accents).
- **Raga, Scale & Shruti Engine:**
  - Base pitch (`C` through `B` with fine cents offset and A4 calibration), 7 tempo presets (*Ati Vilambit* to *Ati Drut*), Tap Tempo, `/2` and `×2` tempo multipliers, and progressive BPM ramp (*Increase by X% every N cycles till BPM*).
  - Rich library of classical Ragas + custom Raga editor with per-swara *shruti* microtonal cent offsets.
- **Practice & Studio Tools:**
  - **Live Pitch Meter:** Real-time microphone autocorrelation pitch detector showing detected *swara*, Western note, Hz, and cents deviation meter.
  - **FX Rack:** 3-band EQ (Low/Mid/High), algorithmic Reverb (room size, dry/wet, width), and ADSR Envelope shaping per instrument or master bus, plus Reset.
  - **Session Recorder:** `MediaRecorder` / Web Audio bus mixer balancing microphone input + accompaniment levels with live VU meters and instant playback/WAV-or-WebM download.
  - **Presets:** Save, load, rename, and delete practice sessions locally.
- **Constraints:**
  - No external paid services, DRM, or network-dependent sample packs.
  - Browser Web Audio requires user gesture to unlock `AudioContext`, and microphone features must degrade gracefully if permission is denied or unavailable.

## Product Principles

1. **Zero Paywalls, Zero Friction:** Every studio capability is open and immediately usable on load.
2. **Musical Precision First:** Audio scheduling uses Web Audio clock lookahead (never jittery `setInterval` audio) and accurate *just-intonation / shruti* ratios relative to tonic *Sa*.
3. **Glanceable Under Practice:** Active beat (*matra*), tonic pitch, BPM, and live pitch needle are readable at arm's length while singing or playing.
4. **Local-First Persistence:** Saved sessions, custom ragas, and FX settings persist in the browser with no account required.

## Accessibility & Inclusion

- Full keyboard operation for transport (Space play/stop), sliders, tabs, Harmonium keys, and Swarmandal strings with clear `:focus-visible` rings.
- High-contrast text and interactive controls; live ARIA status updates for beat cycle and recording state; `prefers-reduced-motion` support.
