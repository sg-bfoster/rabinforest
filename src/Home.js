import axios from 'axios';
import React, { useState, useEffect, useRef } from 'react';
import { scrollBelowChrome, scrollToPageTopThen } from './utils/scroll';
import { openModal } from './features/modalSlice';
import { useDispatch } from 'react-redux';
import { addLink } from './features/assistantSlice';
import API_BASE_URL, { API_ENDPOINTS } from './config/api';
import { visitorMeta } from './config/api';
import { FEATURES } from './config/features';
import { detectSitesInText, getSiteConfig, screenshotModalFor } from './utils/siteDetector';
import { LinkedText } from './utils/linkedText';
import { Hero, ScreenBody } from './components/Hero';
import { NavLink } from 'react-router-dom';
import MiniFace from './face/MiniFace';
import { PLAYGROUND_FACT_CHECK } from './playgroundRoutes';
import { SpeakerIcon, StopIcon } from './components/SpeakerIcons';

// Four are drawn at random per load, so this pool is the site's shop window:
// whatever is in here is what a visitor is most likely to ask first.
//
// The first group deliberately points at the knowledge base's strongest
// material — the three major pieces of work, the scope/ownership framing, and
// the honest "why he would leave" answer. Those sections are the ones written
// to survive a reference check, and before this they only surfaced if a
// visitor happened to think of the question themselves.
//
// 'Where is he based?' was removed: the hero sub-line already says Metro
// Atlanta, so it spent a slot re-answering something on screen.
// The "On the App Store" band. Copy describes what is LIVE in the store, not
// what is in review. Screenshots are the plain (uncaptioned) store captures.
const APP_STORE_APPS = [
    {
        // The tile's anchor: rabinforest.com/#askgwinnett lands on it.
        id: 'askgwinnett',
        name: 'AskGWINnett',
        lead: true,
        meta: 'Civic answers · since Oct 31, 2026',
        text: 'Plain-language answers about Gwinnett County, each linked to its source. Ask by voice, hear answers read aloud, and get meeting-day notifications. The askgwinnett.com Angular app, made native with Capacitor.',
        icon: '/apps/askgwinnett-icon.png',
        shot: '/screenshots/askgwinnett-ios1.jpg',
        shotAlt: 'AskGWINnett on iPhone: the home screen, an answer about a Board of Commissioners vote, and an answer with its sources',
        store: 'https://apps.apple.com/us/app/askgwinnett/id6824590924',
        site: 'https://www.askgwinnett.com',
        siteLabel: 'askgwinnett.com',
    },
    {
        // The tile's anchor: rabinforest.com/#lost-corridors lands on it.
        id: 'lost-corridors',
        name: 'Lost Corridors',
        downloads: getSiteConfig('lost_corridors')?.downloadsLabel,
        meta: 'Escape game · since Nov 5, 2026',
        text: 'A Backrooms escape game in real-time WebGL with physics. Find the taped exit in a fresh maze before the Bacteria finds you. Plays offline.',
        icon: '/apps/lost-corridors-icon.png',
        // Same 2400×1500 light canvas as AskGWINnett's, so the tiles match.
        shot: '/screenshots/lost-corridors-ios-tile.jpg',
        shotAlt: 'Lost Corridors on iPhone: a door outlined in blue tape on a yellow wall, with the camcorder timer and mini-map',
        store: 'https://apps.apple.com/us/app/lost-corridors/id6828006802',
        site: 'https://www.lostcorridors.com',
        siteLabel: 'lostcorridors.com',
    },
    {
        // The tile's anchor: rabinforest.com/#buzz-buzz-football lands on it.
        id: 'buzz-buzz-football',
        name: 'Buzz Buzz Football',
        meta: 'Tabletop football · since Nov 19, 2026',
        text: 'The vibrating tabletop football board of the 1970s, as a physics simulation. Pick a formation and a play, switch the board on, and the figures decide the rest. A full game against a Rookie or a Pro. Plays offline.',
        icon: '/apps/buzz-buzz-football-icon.png',
        // Three phone screens on the same 2400×1500 light canvas as the others.
        shot: '/screenshots/buzz-buzz-football-ios1.jpg',
        shotAlt: 'Buzz Buzz Football on iPhone: the figures lined up with a play chosen, the board running, and a 43-yard field goal try',
        store: 'https://apps.apple.com/us/app/buzz-buzz-football/id6836442726',
        site: 'https://www.buzzbuzzfootball.com',
        siteLabel: 'buzzbuzzfootball.com',
    },
    {
        // The tile's anchor: rabinforest.com/#zap-baseball lands on it.
        id: 'zap-baseball',
        name: 'Zap Baseball',
        meta: 'Handheld baseball · since Nov 29, 2026',
        text: 'The handheld electronic baseball game of the late 1970s, simulated. Time your swing as the pitch runs down a line of red lights, pick your pitch on the wired remote, and play a full game against the computer. Plays offline.',
        icon: '/apps/zap-baseball-icon.png',
        // Three phone screens on the same 2400×1500 light canvas as the others.
        shot: '/screenshots/zap-baseball-ios-tile.jpg',
        shotAlt: 'Zap Baseball on iPhone: the handheld with its diamond of red lights mid-pitch, a home run, and the final box score',
        store: 'https://apps.apple.com/us/app/zap-baseball/id6840120801',
        site: 'https://www.zapbaseball.com',
        siteLabel: 'zapbaseball.com',
    },
    {
        // The tile's anchor: rabinforest.com/#crash-up-derby lands on it.
        // On the App Store for iPad since 2026-12-06 (no iPhone version).
        id: 'crash-up-derby',
        name: 'Crash-Up Derby',
        meta: 'Demolition derby · iPad · since Dec 6, 2026',
        text: 'A demolition derby. Six cars in a dirt arena, three heats: protect the engine in your front, back into the others, and finish in the top three. Wrenches, nitro, and wrecks that burn and blow up.',
        icon: '/apps/crash-up-derby-icon.png',
        // Tablet screens (the game is landscape) on the same 2400×1500 light canvas.
        shot: '/screenshots/crash-up-derby-tile.jpg',
        shotAlt: 'Crash-Up Derby: six dented cars in a dirt arena with a T-bone call-out, a wreck exploding, and the You win card after a heat',
        store: 'https://apps.apple.com/us/app/crash-up-derby/id6842604192',
        site: 'https://www.crashupderby.com',
        siteLabel: 'crashupderby.com',
    },
];

const QUESTION_POOL = [
    // the strong material
    'Give me an example of something he owned end to end',
    'Tell me about the odometer project',
    'What kind of role is he looking for?',
    'Why would he leave his current job?',
    'What is he like to work with?',
    // projects
    'What has Brian built recently?',
    'Tell me about AskGWINnett',
    'What apps has Brian shipped to the App Store?',
    'How did he turn AskGWINnett into an iPhone app?',
    'Can I play Lost Corridors on my iPhone?',
    "What's stilltrue?",
    'Tell me about Callmata',
    "What's RabinAI?",
    'Tell me about Lost Corridors',
    "What's Buzz Buzz Football?",
    'Is Buzz Buzz Football on the App Store?',
    "What's Zap Baseball?",
    'Can I play Zap Baseball on my phone?',
    "What's Crash-Up Derby?",
    "What's Tellspinners?",
    // skills and hiring
    "What's his frontend stack?",
    'Does he work in Angular or React?',
    'Is he available for work?',
    'How do I contact him?',
    // Added 2026-09-04. Each points at knowledge-base material that answers
    // well but that a visitor would otherwise have to guess was there: the
    // ownership section, the Angular 15-to-20 upgrade, and his position on
    // verifying AI output. The analytics one earns its slot for a different
    // reason — it is the question that exposed the fabricated-denial bug, and
    // it is worth keeping in front of people now that it answers correctly.
    'What does he own at Safe-Guard?',
    'Tell me about the Angular upgrade',
    'How does he make sure AI answers are accurate?',
    'Has he set up analytics?',
    // Added 2026-09-10. The three major pieces of work currently only surface
    // odometer + Angular; the Heroku-to-AWS move (the one with a dollar figure
    // that survives a reference check) had no prompt. Security, remote, the
    // design background, and the live brand sites are the same pattern as the
    // 09-04 batch: the KB answers them well, a visitor would not guess to ask.
    'Tell me about the Heroku to AWS migration',
    'Does he own frontend security?',
    'Is he open to remote work?',
    'Does he have a design background?',
    'Which consumer sites has he shipped?',
    // Added 2026-09-12. People-management is the question recruiters actually
    // ask and the KB answers it cleanly; RabinAI Images and the architecture
    // write-ups are on the site but a visitor on this page would not guess to
    // ask about either.
    'Does he manage people?',
    'Can this site generate images?',
    'Has he written architecture docs?',
    // Added 2026-09-24. Sponsorship and a first-time-manager read are
    // recruiter questions the KB answers in one sentence and that a visitor
    // would not guess to click. The box question is the self-hosting thesis
    // rather than another "what's RabinAI?" spec dump. Mentoring is what he
    // actually does with people, as distinct from the direct-reports no.
    'Does he need visa sponsorship?',
    'Would he consider a manager role?',
    'Why did he build his own AI server?',
    'Does he mentor other developers?',
    // Added 2026-12-19. The material the assistant gained with retrieval:
    // the white paper, the three-model switch, the Experimental Cheese
    // project list, the Callmata papers, the box's hardware and the answer
    // audit. Each was asked of the live assistant before it went in.
    "How did he cut the assistant's cold start from 51 seconds to 15?",
    'Which AI models can this site switch between?',
    'Which of his projects failed?',
    'How does a Callmata call ring a phone?',
    'What hardware does his AI box run on?',
    'How does the assistant check its own answers?',
];

const pickQuestions = (pool, n) => {
    const copy = pool.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, n);
};

// Generate a unique conversation ID
const generateConversationId = () => {
    return 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};


// Model ids arrive vendor-prefixed and long ('openai/gpt-oss-20b',
// 'qwen/qwen3-30b-a3b-2507', 'gemini-3.1-flash-lite'). The badge has room for
// the part a person recognises, and the full id stays in the tooltip.
const shortModel = (id) => {
    if (!id) return '';
    const tail = String(id).split('/').pop();
    return tail.length > 24 ? `${tail.slice(0, 23)}\u2026` : tail;
};

const Home = () => {
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    // Milliseconds the box has been building, straight from the stream's
    // heartbeat. Null when nothing is pending, or once text starts arriving.
    const [waitingMs, setWaitingMs] = useState(null);
    const [suggested, setSuggested] = useState(() => pickQuestions(QUESTION_POOL, 4));
    const [conversationId, setConversationId] = useState(() => {
        // Get or create conversation ID from localStorage
        const storedId = localStorage.getItem('conversationId');
        if (storedId) {
            return storedId;
        }
        const newId = generateConversationId();
        localStorage.setItem('conversationId', newId);
        return newId;
    });
    const [messages, setMessages] = useState(() => {
        // Load messages from local storage on initial render.
        const storedMessages = localStorage.getItem('assistantMessages');
        return storedMessages ? JSON.parse(storedMessages) : [];
    });
    const askCardRef = useRef(null);
    const stickToBottom = useRef(true);
    const clearingRef = useRef(false);
    const dispatch = useDispatch();

    /**
     * Ask the assistant, rendering the answer as it arrives when the server
     * streams it. The server sends SSE only when the local model is serving;
     * Gemini replies with a normal JSON body, so both shapes are handled and
     * onDelta simply never fires in the non-streaming case.
     */
    const fetchResponse = async (prompt, history, conversationId, onDelta, onWaiting) => {
        // Strip UI-only fields (engine, streaming) before sending history back:
        // Gemini rejects unknown keys inside contents[] with a 400.
        const apiHistory = (history || []).map((m) => ({ role: m.role, parts: m.parts }));

        const res = await fetch(API_ENDPOINTS.GEMINI_ASSISTANT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt, history: apiHistory, conversationId, stream: true, ...visitorMeta() }),
        });
        // 429 = the per-IP ceiling; the body is a normal answer shape with a polite
        // line, so it renders as a reply instead of the generic failure.
        if (res.status === 429) {
            const data = await res.json().catch(() => ({}));
            let text = 'Give me a minute and ask again.';
            try { text = JSON.parse(data.response).text || text; } catch { /* keep default */ }
            return { text, links: [], engine: 'limit', model: null };
        }
        if (!res.ok) throw new Error(`Assistant request failed (${res.status})`);

        if (!res.headers.get('content-type')?.includes('text/event-stream')) {
            const data = await res.json();
            const engine = data.engine || 'gemini';
            const model = data.model || null;
            // Only the box's JSON shape is grammar-enforced at the sampler;
            // Gemini's is merely requested, so a body that isn't valid JSON is
            // possible on exactly this path. An unguarded JSON.parse here threw
            // and showed "Something went wrong reaching the assistant" to a
            // visitor whose question the server had in fact answered — 200,
            // 21.5s, real content. Fall back to treating it as plain text.
            try {
                const parsed = JSON.parse(data.response);
                return { text: parsed.text ?? '', links: parsed.links ?? [], engine, model, sources: data.sources || [] };
            } catch {
                const raw = typeof data.response === 'string' ? data.response.trim() : '';
                if (!raw) throw new Error('Assistant returned an unusable response');
                return { text: raw, links: [], engine, model };
            }
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = '';
        let text = '';
        let links = [];
        let sources = [];
        let engine = 'rabinai';
        let model = null;
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });
            const lines = buf.split('\n');
            buf = lines.pop();
            for (const line of lines) {
                if (!line.startsWith('data: ')) continue;
                let evt;
                try { evt = JSON.parse(line.slice(6)); } catch { continue; }
                if (evt.engine) engine = evt.engine;
                if (evt.model) model = evt.model;
                // Heartbeat while the box prefills. Carries no text — it exists
                // so the visitor sees the machine working instead of a still
                // screen, and so Heroku keeps the stream open.
                if (evt.waiting !== undefined) onWaiting?.(evt.waiting);
                if (evt.delta) {
                    text += evt.delta;
                    onDelta?.(text, engine, model);
                }
                if (evt.done) {
                    links = evt.links || [];
                    sources = Array.isArray(evt.sources) ? evt.sources : [];
                    if (evt.engine) engine = evt.engine;
                    if (evt.model) model = evt.model;
                    // The server sends the authoritative text on done; trust it
                    // over the accumulated deltas, which can lag the final
                    // fragment.
                    //
                    // No length guard. It used to require done.text to be at
                    // least as long as the deltas, which was protecting against
                    // a lagging parser — but the server now also STRIPS
                    // scaffolding the model leaked into its own text ("Links: []"
                    // trailing an answer), and a tidied text is legitimately
                    // SHORTER. The guard would have rejected the correct value
                    // and left the leak on screen, making the server fix a no-op
                    // on exactly the path that streams.
                    if (typeof evt.text === 'string' && evt.text.length > 0) {
                        text = evt.text;
                    }
                }
            }
        }
        return { text, links, engine, model, sources };
    };

    const handleThumbnailClick = (site) => {
        dispatch(openModal(screenshotModalFor(site)));
    };

    const handleSubmit = async (e, override) => {
        e?.preventDefault();

        const currentPrompt = (override ?? prompt).trim();
        if (!currentPrompt || isLoading) return;

        // Clear the input immediately
        setPrompt('');

        stickToBottom.current = true; // asking implies wanting to see the answer

        // Add user's message to the chat
        const userMessage = { role: 'user', parts: [{ text: currentPrompt }] };
        const newMessages = [...messages, userMessage]; // Create new array for immutability
        setMessages(newMessages); // Update state
        setIsLoading(true);
        setWaitingMs(null);

        try {
            // Render partial text in place as it streams in. The engine/model
            // pill waits until the reply is finished and sits under the text —
            // appending the model name to a tag at the top of a long answer is
            // invisible to anyone who followed the stream.
            const onDelta = (sofar, engine) => {
                if (clearingRef.current) return;
                setWaitingMs(null); // text is arriving; the counter has done its job
                setMessages([...newMessages, { role: 'model', parts: [{ text: sofar }], streaming: true, engine }]);
            };

            const response = await fetchResponse(
                currentPrompt, messages, conversationId, onDelta, setWaitingMs,
            );
            if (clearingRef.current) return;
            const mockResponse = {
                role: 'model',
                parts: [{ text: response.text }],
                engine: response.engine,
                model: response.model,
                // What the box was handed for this question (its own notes, a
                // paper, a write-up). UI-only: apiHistory strips it.
                sources: response.sources || [],
            };

            if (response.links && response.links.length > 0) {
                response.links.forEach((link) => {
                    dispatch(addLink({ 'url': link, 'text': link }));
                });
            }
            setMessages([...newMessages, mockResponse]);
        } catch (error) {
            if (clearingRef.current) return;
            console.error('Assistant request failed:', error);
            setMessages([
                ...newMessages,
                { role: 'model', parts: [{ text: 'Something went wrong reaching the assistant. Please try again.' }] },
            ]);
        } finally {
            if (!clearingRef.current) setIsLoading(false);
        }
    };

    // Function to handle resetting the chat
    // ── Read aloud ─────────────────────────────────────────────────────
    // One <audio> for the whole page, not one per message: starting a second
    // answer must stop the first, and a shared element makes that automatic
    // rather than a bookkeeping exercise across N components.
    const audioRef = useRef(null);
    const audioUrlRef = useRef(null);
    // Bumped on every stop/start. An in-flight chunk fetch checks it before
    // playing, so audio from a cancelled answer can never jump the queue.
    const speechRunRef = useRef(0);
    // The same idea for background synthesis: bumped when a newer answer
    // arrives or the page goes away, so a warm for a superseded answer stops
    // between chunks instead of running to the end.
    const warmRunRef = useRef(0);
    const [speakingIndex, setSpeakingIndex] = useState(null);
    const [loadingSpeechIndex, setLoadingSpeechIndex] = useState(null);

    // Answers carry anchor markup (LinkedText renders it), and a speech engine
    // would happily read "a href equals https colon" out loud. Strip to the
    // words a person would actually say.
    const spokenTextFor = (html) => {
        const el = document.createElement('div');
        el.innerHTML = html.replace(/\*\*(.+?)\*\*/g, '$1');
        return (el.textContent || '').replace(/\s+/g, ' ').trim();
    };

    /**
     * Split an answer into speakable chunks on sentence boundaries.
     *
     * The whole point is time-to-first-audio. Synthesising a full answer took
     * ~9s measured end to end; one sentence takes a fraction of that, and the
     * rest is fetched while the reader is already listening. Chunks are capped
     * so a single runaway sentence cannot recreate the original wait.
     */
    const CHUNK_TARGET_CHARS = 220;

    const chunkForSpeech = (text) => {
        // Split AFTER terminal punctuation, keeping it attached — a chunk that
        // ends mid-clause is audible as a wrong pause.
        const sentences = text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [text];
        const chunks = [];
        let current = '';
        for (const sentence of sentences) {
            if (current && (current + sentence).length > CHUNK_TARGET_CHARS) {
                chunks.push(current.trim());
                current = sentence;
            } else {
                current += sentence;
            }
        }
        if (current.trim()) chunks.push(current.trim());
        return chunks.filter(Boolean);
    };

    const stopSpeaking = () => {
        // Invalidate anything still in flight before touching the element.
        speechRunRef.current += 1;
        // Pause but KEEP the element: it carries the browser's permission to
        // play (see unlockAudio), and throwing it away would mean asking for
        // that permission again at a moment when we no longer have a gesture.
        if (audioRef.current) audioRef.current.pause();
        if (audioUrlRef.current) {
            // Blob URLs leak until revoked; a long chat would pin every clip.
            URL.revokeObjectURL(audioUrlRef.current);
            audioUrlRef.current = null;
        }
        setSpeakingIndex(null);
    };

    /**
     * Claim playback permission SYNCHRONOUSLY, while the click is still the
     * browser's idea of a user gesture.
     *
     * Chrome grants transient activation for only a few seconds. Speech for a
     * full answer takes ~9s to synthesise, so by the time the audio arrives the
     * original click has expired and play() fails with NotAllowedError — on a
     * long answer, for a real user, having worked fine on a short one in
     * testing. Playing a silent clip inside the handler marks this element as
     * user-activated once; every later play() on the SAME element is allowed,
     * however long the fetch took. Chunking shortens that gap but does not
     * remove it, so this stays.
     */
    const SILENT_WAV =
        'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=';

    const unlockAudio = () => {
        if (!audioRef.current) audioRef.current = new Audio(SILENT_WAV);
        // Rejection is fine and expected on browsers that need no unlocking.
        audioRef.current.play().catch(() => {});
        return audioRef.current;
    };

    /**
     * Synthesised audio, keyed by the exact text spoken.
     *
     * WHY BLOBS AND NOT BLOB URLs. A cached URL has to stay un-revoked to be
     * reusable, and every un-revoked URL pins its buffer for the life of the
     * page — a long chat would hold every clip it ever played. Caching the
     * Blob instead lets playback keep its existing create-then-revoke
     * discipline while the underlying audio is still reused.
     *
     * Keyed by TEXT, not by message index, so the same sentence appearing in
     * two answers is synthesised once — and so a cache entry cannot go stale
     * against the message it came from.
     *
     * Bounded, because this is a tab that may stay open all day.
     */
    const speechCacheRef = useRef(new Map());
    const SPEECH_CACHE_MAX = 60;

    /**
     * Requests currently in the air, keyed the same way as the cache.
     *
     * The background warm and a click on the speaker walk the SAME chunks in
     * the SAME order, so without this a visitor who clicks while the warm is
     * still running issues a second request for a sentence already being
     * synthesised — doubling the load on the box for audio it is about to
     * hand over anyway. Joining the in-flight promise makes the click free
     * whenever the warm has merely started on that chunk, not just finished.
     */
    const speechInflightRef = useRef(new Map());

    /**
     * Which engine spoke last, straight from X-TTS-Engine: 'kokoro' is the
     * box, 'openai' is the paid fallback, null means nothing has spoken yet
     * this session.
     *
     * This is the only FIRST-HAND evidence the client gets about whether the
     * box's TTS is serving, and it costs nothing to collect — the server
     * already tags every response and already exposes the header to fetch().
     */
    const ttsEngineRef = useRef(null);

    /** The synthesised Blob for one chunk, fetched at most once. */
    const speechBlobFor = async (key) => {
        const cached = speechCacheRef.current.get(key);
        if (cached) return cached;

        const existing = speechInflightRef.current.get(key);
        if (existing) return existing;

        const request = (async () => {
            const res = await fetch(API_ENDPOINTS.READ_ALOUD, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // The server rejects anything longer, so trim here rather than
                // trading a spoken answer for a 400. The persona is the face's
                // voice (bfoster-services VOICE_PERSONAS): one voice for the
                // site, not a narrator and a character.
                body: JSON.stringify({ prompt: key, persona: 'assistant' }),
            });
            if (!res.ok) throw new Error(`read aloud failed: ${res.status}`);
            // Recorded on EVERY synthesis, warm or click, so the warm path
            // always has a current reading of which engine is answering.
            ttsEngineRef.current = res.headers.get('X-TTS-Engine') || ttsEngineRef.current;

            const blob = await res.blob();
            // Insertion order is age order, so the first key is the oldest.
            speechCacheRef.current.set(key, blob);
            while (speechCacheRef.current.size > SPEECH_CACHE_MAX) {
                speechCacheRef.current.delete(speechCacheRef.current.keys().next().value);
            }
            return blob;
        })();

        speechInflightRef.current.set(key, request);
        try {
            return await request;
        } finally {
            // Clear on failure too: a chunk that failed once must be
            // retryable, or a transient 502 would mute it for the session.
            speechInflightRef.current.delete(key);
        }
    };

    /** One chunk of speech as a blob URL, or null if the run was cancelled. */
    const fetchSpeech = async (chunk, run) => {
        const blob = await speechBlobFor(chunk.slice(0, 4096));
        // A cancelled run must not resurrect audio, cached or not.
        if (run !== undefined && speechRunRef.current !== run) return null;
        return URL.createObjectURL(blob);
    };

    /**
     * Warm the cache for a chunk without playing it. Errors are swallowed on
     * purpose: a failed prefetch must never surface, because the visitor did
     * not ask for anything — they just have not clicked yet.
     */
    const prefetchSpeech = async (chunk) => {
        const key = chunk.slice(0, 4096);
        if (!key) return;
        try {
            // Deliberately no URL: the cache holds Blobs, and a URL made here
            // would have to be revoked or it pins its buffer for the life of
            // the page.
            await speechBlobFor(key);
        } catch {
            /* speculative work; the click path will try again and report */
        }
    };

    /** Play one blob URL to completion on the shared element. */
    const playUrl = (audio, url) =>
        new Promise((resolve, reject) => {
            audioUrlRef.current = url;
            audio.src = url;
            audio.onended = resolve;
            audio.onerror = () => reject(new Error('audio decode failed'));
            // Never await play(): its promise can sit pending indefinitely when
            // the browser defers playback, which shows up as a button stuck
            // mid-load with a successful 200 behind it. onended drives us
            // forward instead; a genuine rejection still surfaces here.
            audio.play().catch(reject);
        });

    const handleReadAloud = async (index, html) => {
        // Belt and braces: the button is not rendered when the flag is off, but
        // the handler is the thing that spends money, so it checks too.
        if (!FEATURES.readAloud) return;
        // Second click on the message that is talking = stop.
        if (speakingIndex === index) {
            stopSpeaking();
            return;
        }
        stopSpeaking();

        const text = spokenTextFor(html);
        if (!text) return;

        // Must happen before the first await, or the gesture is already gone.
        const audio = unlockAudio();
        const run = speechRunRef.current;
        const chunks = chunkForSpeech(text);

        setLoadingSpeechIndex(index);
        try {
            // Pipeline: the next chunk is synthesised while the current one
            // plays, so the reader waits only for the FIRST one. Kick off chunk
            // 0 and then always stay one request ahead.
            let pending = fetchSpeech(chunks[0], run);

            for (let i = 0; i < chunks.length; i += 1) {
                const url = await pending;
                if (speechRunRef.current !== run) return; // stopped mid-flight
                if (!url) return;

                // Start the NEXT synthesis before playing this one — that
                // overlap is the entire speed-up.
                pending =
                    i + 1 < chunks.length
                        ? fetchSpeech(chunks[i + 1], run)
                        : Promise.resolve(null);

                if (i === 0) {
                    setLoadingSpeechIndex(null);
                    setSpeakingIndex(index);
                }
                await playUrl(audio, url);
                URL.revokeObjectURL(url);
                if (audioUrlRef.current === url) audioUrlRef.current = null;
                if (speechRunRef.current !== run) return;
            }
            setSpeakingIndex(null);
        } catch (err) {
            console.error('read aloud:', err);
            if (speechRunRef.current === run) stopSpeaking();
        } finally {
            setLoadingSpeechIndex((current) => (current === index ? null : current));
        }
    };

    // Leaving the page mid-sentence should not keep talking — and should not
    // keep synthesising the rest of an answer nobody is there to hear.
    useEffect(
        () => () => {
            warmRunRef.current += 1;
            stopSpeaking();
        },
        [],
    );

    /**
     * SYNTHESISE THE WHOLE ANSWER in the background as soon as it is finished.
     *
     * Speech stays OPT-IN per answer (Brian, 2026-09-17: a universal toggle
     * was built and rejected — the per-answer button is the control). This
     * does not change that. It changes only WHEN the work happens: the button
     * used to render at the end of the animation and then start a ~3s
     * synthesis on click, so the speaker was a button that visibly did
     * nothing for a beat. Building the audio while the visitor is still
     * reading means the click plays immediately.
     *
     * Supersedes the earlier version, which warmed only the first chunk and
     * only after a visitor had already clicked the speaker once (Brian,
     * 2026-09-20: warm every answer, whole).
     *
     * ONLY WHEN THE BOX IS AWAKE. Warming unconditionally would turn a
     * per-click cost into a per-answer OpenAI bill across all traffic, for
     * audio most visitors never play — the free path is the only one worth
     * spending speculatively. The gate is the answer's OWN engine tag: the
     * LLM and Kokoro run on the same machine behind the same tunnel, so an
     * answer that came back 'rabinai' is proof the box was up seconds ago,
     * and it costs nothing to read because it is already on the message.
     *
     * That tag is evidence about the BOX, not about Kokoro specifically, so
     * warmAnswer double-checks X-TTS-Engine as it goes and abandons the rest
     * the moment the cloud turns out to be answering. The exposure in the
     * box-up-Kokoro-down case is therefore one short chunk per answer, and it
     * heals itself the moment Kokoro comes back.
     *
     * SEQUENTIAL, not parallel. Nothing is waiting on this, and a burst of
     * concurrent requests would take the box away from the job the next
     * visitor IS waiting on — generation. One chunk at a time still finishes
     * far ahead of anyone finishing the reading.
     *
     * Keyed on the index of the last message, not its text: an answer still
     * streaming must not be synthesised in pieces.
     */
    // Starts at the last RESTORED message, so reopening the tab does not
    // re-synthesise an answer the visitor read yesterday. Only answers this
    // session produced are warmed.
    const lastWarmedIndexRef = useRef(messages.length - 1);

    const warmAnswer = async (chunks, run) => {
        for (const chunk of chunks) {
            if (warmRunRef.current !== run) return;
            // The cloud answered the last chunk, so Kokoro is the part that
            // is down even though the box took the question. Every further
            // chunk would be OpenAI money spent on audio nobody asked for.
            // Stop here: the click path still works and still falls back, it
            // just does so on demand, which is what it did before any of
            // this warming existed.
            if (ttsEngineRef.current === 'openai') return;
            await prefetchSpeech(chunk);
        }
    };

    useEffect(() => {
        if (!FEATURES.readAloud) return;
        const index = messages.length - 1;
        const msg = messages[index];
        if (!msg || msg.role !== 'model' || msg.streaming) return;
        if (lastWarmedIndexRef.current === index) return; // already warmed
        // Gemini answered, or this is the error message (no engine at all):
        // either way the box is asleep or busy and speech would cost money.
        if (msg.engine !== 'rabinai') return;

        const text = spokenTextFor(msg.parts?.[0]?.text || '');
        if (!text) return;
        lastWarmedIndexRef.current = index;
        // A fresh answer FROM THE BOX is fresh evidence the machine is up, so
        // an 'openai spoke' reading from earlier in the session does not mute
        // warming for good. warmAnswer re-checks on the first chunk and backs
        // out again if Kokoro is still the part that is down.
        ttsEngineRef.current = null;
        warmRunRef.current += 1;
        warmAnswer(chunkForSpeech(text), warmRunRef.current);
        // The helpers are recreated every render; depending on them would
        // re-fire this for the same answer. The index guard is what makes it
        // idempotent.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [messages]);

    const handleResetChat = () => {
        if (clearingRef.current) return;
        clearingRef.current = true;
        // Stop pinning the composer so the ride to the top isn't fought.
        stickToBottom.current = false;
        stopSpeaking();
        // Ride the existing thread to the top, THEN unmount it. Deleting
        // first collapses the page and the viewport snaps — that's the jump.
        scrollToPageTopThen(() => {
            localStorage.removeItem('assistantMessages');
            const newConversationId = generateConversationId();
            localStorage.setItem('conversationId', newConversationId);
            setConversationId(newConversationId);
            setMessages([]);
            setPrompt('');
            setIsLoading(false);
            setSuggested(pickQuestions(QUESTION_POOL, 4));
            clearingRef.current = false;
        });
    };

    // Nudge the assistant's prefix cache as soon as someone lands, so the box
    // is usually warm by the time they finish reading and type a question.
    // Fire-and-forget: failures are irrelevant since the answer path falls
    // back to the cloud model on its own.
    useEffect(() => {
        fetch(API_ENDPOINTS.ASSISTANT_WARM, { method: 'POST' }).catch(() => {});
    }, []);

    useEffect(() => {
        const onScroll = () => {
            const el = askCardRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            stickToBottom.current = rect.bottom < window.innerHeight + 160;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Deep links like rabinforest.com/#apps (the Lost Corridors author link).
    // The page renders client-side and App resets scroll on every route, so
    // the browser's own hash jump never lands; scroll once after paint and
    // again on load, when images above have settled. Declared before the
    // conversation pin below so a saved chat doesn't drag the page back down.
    useEffect(() => {
        const id = decodeURIComponent(window.location.hash.slice(1));
        if (!id) return;
        const go = () => {
            const el = document.getElementById(id);
            if (el) scrollBelowChrome(el, { behavior: 'auto' });
        };
        if (!document.getElementById(id)) return;
        stickToBottom.current = false;
        const raf = requestAnimationFrame(go);
        if (document.readyState !== 'complete') window.addEventListener('load', go, { once: true });
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('load', go);
        };
    }, []);

    useEffect(() => {
        // Pin the composer (bottom of the card) in view. Scrolling a sentinel
        // in the thread used to land mid-card and hide the input under the fold.
        if (messages.length > 0 && stickToBottom.current) {
            askCardRef.current?.scrollIntoView({
                block: 'end',
                behavior: isLoading ? 'auto' : 'smooth',
            });
        }

        // Save messages to local storage whenever they change
        localStorage.setItem('assistantMessages', JSON.stringify(messages));
    }, [messages, isLoading]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <>
            <Hero variant="assistant">
                <h1 className="hero-h1">Ask me about Brian Foster.</h1>
                <p className="hero-sub">
                    Senior UI engineer in Metro Atlanta. This project: RabinAI, runs on hardware in his basement he configured himself.
                </p>
                <form onSubmit={handleSubmit} className="ask-form">
                    <div ref={askCardRef} className={`ask-card${messages.length > 0 ? ' ask-card--live' : ''}`}>
                        {messages.length > 0 && (
                            <>
                            <button
                                type="button"
                                className="btn btn-ghost ask-card-restart"
                                onClick={handleResetChat}
                            >
                                Clear and start over
                            </button>
                            {/* One switch for the whole conversation, rather
                                than a decision per answer. aria-pressed is the
                                honest role here: it is a toggle, not a command,
                                and a screen reader should say so. */}
                            <div className="ask-card-thread">
                                {messages.map((msg, index) => {
                                    const isAssistantMessage = msg.role === 'model';
                                    const isStreaming = !!msg.streaming;
                                    const rawText = msg.parts[0].text;
                                    const messageText = isStreaming ? rawText.replace(/<[^>]*$/, '') : rawText;
                                    const detectedSites =
                                        isAssistantMessage && !isStreaming ? detectSitesInText(messageText) : [];

                                    if (!isAssistantMessage) {
                                        return (
                                            <div key={index} className="msg-user">{messageText}</div>
                                        );
                                    }

                                    const engineLabel =
                                        msg.engine === 'gemini' ? 'Gemini'
                                        : msg.engine === 'rabinai' ? 'RabinAI'
                                        : null;

                                    const canSpeak =
                                        FEATURES.readAloud && !isStreaming && !!messageText.trim();

                                    // The avatar signs off the NEWEST reply only, at its foot,
                                    // in the row with the engine tag and the speaker: brow up
                                    // while the text is still arriving, mouth moving while this
                                    // reply is read aloud. (Above the heading it floated over
                                    // the forest; at the top of the reply it was away from the
                                    // controls it belongs with. Brian, 2026-10-05.)
                                    // Parked behind FEATURES.assistantAvatar (off): see features.js.
                                    const withFace = FEATURES.assistantAvatar && index === messages.length - 1;

                                    return (
                                        <div key={index} className="msg-assistant">
                                            <span className="msg-text">
                                                <LinkedText text={messageText} />
                                            </span>
                                            {detectedSites.length > 0 && (
                                                <div className="site-thumbnails-container">
                                                    {detectedSites.map((site) => (
                                                        <button
                                                            key={site.key}
                                                            type="button"
                                                            className={`site-thumbnail${site.imageFit === 'contain' ? ' site-thumbnail--contain' : ''}`}
                                                            onClick={() => handleThumbnailClick(site)}
                                                            title={`View ${site.displayName}`}
                                                        >
                                                            <img
                                                                src={site.screenshotPath}
                                                                alt=""
                                                                className="site-thumbnail-image"
                                                            />
                                                            <span className="site-thumbnail-label">
                                                                {site.displayName}
                                                                <span> · {site.chipSuffix || 'screenshot'}</span>
                                                            </span>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                            {!isStreaming && msg.engine === 'rabinai' && msg.sources?.length > 0 && (
                                                // "Read", not "sources": this is what retrieval handed
                                                // the model for the question, not a claim about which
                                                // sentence came from where.
                                                <div className="msg-sources">
                                                    <span className="msg-sources-label">Read for this answer</span>
                                                    {msg.sources.map((s) => {
                                                        const detail = s.sections?.length ? s.sections.join(' · ') : '';
                                                        const body = (
                                                            <>
                                                                {s.title}
                                                                {detail && <span className="msg-source-detail">{detail}</span>}
                                                            </>
                                                        );
                                                        // A paper's address is a path on the API server.
                                                        const href = s.url ? (s.url.startsWith('/') ? `${API_BASE_URL}${s.url}` : s.url) : null;
                                                        return href ? (
                                                            <a
                                                                key={s.title}
                                                                className="msg-source"
                                                                href={href}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                            >
                                                                {body}
                                                            </a>
                                                        ) : (
                                                            <span
                                                                key={s.title}
                                                                className="msg-source msg-source--plain"
                                                                title="Facts about Brian that he wrote for this assistant"
                                                            >
                                                                {body}
                                                            </span>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                            {(withFace || (!isStreaming && (engineLabel || canSpeak))) && (
                                                <div className="msg-meta">
                                                    {withFace && <MiniFace thinking={isStreaming} speaking={speakingIndex === index} />}
                                                    {!isStreaming && engineLabel && (
                                                        <span
                                                            className={`engine-tag engine-${msg.engine}`}
                                                            title={
                                                                msg.engine === 'rabinai'
                                                                    ? `Answered by Brian's home inference box${msg.model ? ` running ${msg.model}` : ''}`
                                                                    : `Answered by Google Gemini (RabinAI was offline or busy)${msg.model ? ` — ${msg.model}` : ''}`
                                                            }
                                                        >
                                                            <span className="engine-tag-dot" aria-hidden="true" />
                                                            {engineLabel}
                                                            {msg.model && (
                                                                // Which model, not just which engine. The box can be
                                                                // swapped and Gemini can fall back to a different
                                                                // version, so the engine alone no longer identifies
                                                                // what actually answered.
                                                                <span className="engine-tag-model">{shortModel(msg.model)}</span>
                                                            )}
                                                        </span>
                                                    )}
                                                    {canSpeak && (
                                                        <button
                                                            type="button"
                                                            className={`read-aloud-btn${
                                                                loadingSpeechIndex === index ? ' is-loading' : ''
                                                            }`}
                                                            onClick={() => handleReadAloud(index, messageText)}
                                                            disabled={loadingSpeechIndex === index}
                                                            aria-label={
                                                                speakingIndex === index ? 'Stop reading' : 'Read this answer aloud'
                                                            }
                                                            title={
                                                                speakingIndex === index ? 'Stop reading' : 'Read this answer aloud'
                                                            }
                                                        >
                                                            {speakingIndex === index ? <StopIcon /> : <SpeakerIcon />}
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                {/* Pending row: the box is prefilling and has sent
                                    no text yet. Before this, the visitor watched a
                                    still screen for up to 45s and reasonably
                                    concluded it had hung — the machine was working
                                    the whole time (GPU memory visibly filling), it
                                    just had nothing to say yet. The seconds come
                                    from the stream's heartbeat, not a local timer,
                                    so the number is the box's actual elapsed work
                                    rather than the browser's guess about it. */}
                                {isLoading && waitingMs !== null && (
                                    <div className="msg-pending-row">
                                        {/* Thinking, beside the wait, until the reply itself
                                            appears and takes the face over. */}
                                        {FEATURES.assistantAvatar && messages[messages.length - 1]?.role !== 'model' && <MiniFace thinking />}
                                        <div className="msg-pending" role="status" aria-live="polite">
                                            <span className="msg-pending-dot" aria-hidden="true" />
                                            <span>RabinAI is building an answer</span>
                                            <span className="msg-pending-secs">{Math.floor(waitingMs / 1000)}s</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                            </>
                        )}
                        <div className="ask-card-composer">
                            <textarea
                                rows="2"
                                placeholder={
                                    messages.length === 0
                                        ? "Ask about his stack, what he's shipped, or whether he's available…"
                                        : ''
                                }
                                aria-label="Your question"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                onKeyDown={handleKeyDown}
                            />
                            <div className="ask-card-footer">
                                <span>Enter to send · Shift+Enter for a new line</span>
                                <div className="ask-card-actions">
                                    {messages.length > 0 && (
                                        <button type="button" className="btn btn-ghost" onClick={handleResetChat}>
                                            Clear
                                        </button>
                                    )}
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={isLoading}
                                        aria-busy={isLoading}
                                    >
                                        {isLoading && <span className="spinner" aria-hidden="true" />}
                                        Send {isLoading ? '' : <span aria-hidden="true">↑</span>}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
                {/* Always rendered, never gated on messages.length. Unmounting these
                    the moment a question was submitted collapsed the page height and
                    jerked the scroll position upward mid-answer. They are also still
                    useful once a conversation is underway — a visitor who has read one
                    answer is exactly who wants an easy second question. */}
                <div className="popular-questions">
                    <div className="eyebrow">Popular questions</div>
                    {suggested.map((q) => (
                        <button
                            key={q}
                            type="button"
                            className="popular-row"
                            onClick={() => handleSubmit(null, q)}
                            disabled={isLoading}
                        >
                            {q}
                            <span aria-hidden="true">→</span>
                        </button>
                    ))}
                </div>
            </Hero>
            <ScreenBody width="assistant">
                {/* The shipped App Store apps in equal tiles (Brian, 2026-11-06;
                    Buzz Buzz Football added 2026-11-19, Zap Baseball 2026-11-29;
                    Crash-Up Derby 2026-12-03, on the store 2026-12-06),
                    AskGWINnett first: it
                    is the work a hiring reader should see first; the games
                    show range.
                    The badge is Apple's artwork, unmodified, as their marketing
                    guidelines require. No ratings: the apps are weeks old. */}
                <section id="apps" className="app-band" aria-labelledby="app-band-title">
                    <h2 id="app-band-title">On the App Store</h2>
                    <p className="app-band-lede">
                        Five of his own projects, all free on the App Store. Four are for iPhone and iPad; Crash-Up Derby is for iPad.
                    </p>
                    <div className="app-band-grid">
                        {APP_STORE_APPS.map((app) => (
                            <article key={app.name} id={app.id} className={`app-tile${app.lead ? ' app-tile--lead' : ''}${app.downloads ? ' app-tile--banded' : ''}`}>
                                {app.downloads ? <div className="corner-band"><span>{app.downloads}</span></div> : null}
                                <div className="app-tile-head">
                                    <img className="app-tile-icon" src={app.icon} alt="" width="56" height="56" />
                                    <div>
                                        <h3 className="app-tile-name">{app.name}</h3>
                                        <div className="app-tile-meta">{app.meta}</div>
                                    </div>
                                </div>
                                <p className="app-tile-text">{app.text}</p>
                                <img className="app-tile-shot" src={app.shot} alt={app.shotAlt} loading="lazy" />
                                <div className="app-tile-actions">
                                    {app.store ? (
                                        <a href={app.store} target="_blank" rel="noopener noreferrer" className="app-tile-badge">
                                            <img src="/apps/app-store-badge.svg" alt={`Download ${app.name} on the App Store`} width="120" height="40" />
                                        </a>
                                    ) : (
                                        <span className="app-tile-soon">{app.soon}</span>
                                    )}
                                    <a href={app.site} target="_blank" rel="noopener noreferrer" className="app-tile-site">
                                        {app.siteLabel} <span aria-hidden="true">↗</span>
                                    </a>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
                <section className="trust-band">
                    <h2>How this is built</h2>
                    <div className="trust-band-grid">
                        <div>
                            <div className="trust-band-title">Same source as the resume</div>
                            <p>Answers come from the document Brian keeps for this site — the same one that generates the PDF. Update it once, and both stay in sync.</p>
                        </div>
                        <div>
                            <div className="trust-band-title">Home box, or Gemini</div>
                            <p>RabinAI runs on hardware in his house. If it's cold or busy, Gemini takes the turn and the reply is tagged. You always get an answer, and you always know which model wrote it.</p>
                        </div>
                        <div>
                            <div className="trust-band-title">A judge you can run</div>
                            <p>
                                stilltrue is his open-source fact checker — the same machinery behind AskGWINnett.
                                Open{' '}
                                <NavLink to={PLAYGROUND_FACT_CHECK}>Fact Check</NavLink>
                                , paste a claim and a source, and it rules whether the source actually backs the sentence.
                            </p>
                        </div>
                    </div>
                </section>
            </ScreenBody>
        </>
    );
}

export default Home;
