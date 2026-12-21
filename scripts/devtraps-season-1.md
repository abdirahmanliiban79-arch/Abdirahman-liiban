# @im.devtraps: Season 1 scripts

## v4 (current): intros, new names, longer cuts

The final voiceover text for each episode is in `scripts/vo/ep1.txt` … `ep6.txt`. Voice for EP1, EP2 and EP5: Roger on ElevenLabs (eleven_multilingual_v2). EP3, EP4 and EP6: the free open-source Kokoro voice `am_michael`, made locally because the ElevenLabs credits ran out. They can be re-voiced with Roger later; the scenes follow the words, not fixed seconds. The v3 scripts below are kept for reference only.

- **Intro on every video, and no two intros alike.** Each starts with the everyday moment, asks the question, then says that almost nobody asks it. The line "So let's find out" was the same in all six, so it is gone. Each intro now ends its own way, in words and on screen:

| Ep | Intro ends on | On screen |
|---|---|---|
| 1 | "Almost nobody asks." | The question arrives as a chat message from "your brain" at 2:14 AM, gets "Seen by 0 people", an ALMOST NOBODY ASKS chip, then DevTraps starts typing |
| 2 | "Most people never do." | Black title card THE QUESTION with wipe-in lines, a hard cut to MOST PEOPLE / NEVER DO., then a 3-2-1 film leader into chapter one |
| 3 | "Nobody asks this. And the real answer will change how much you trust some apps." | The question is run as a command (`ask --everyone`), it searches 8 billion humans, `results: 0`, a red `[ WARN ]` bar, then `./real_answer.sh` with a progress bar |
| 4 | "Most people never think about it. Let me take you behind the counter." | A split-flap DEPARTURES board flips in the questions, a passport stamp MOST PEOPLE NEVER ASK lands, then BEHIND COUNTER flips in with a blinking GO |
| 5 | "Most people never think about it. Developers think about it a lot." | Question card, a crowd with a MOST PEOPLE NEVER ASK stamp, then a glitch to DEVELOPERS? A LOT. |
| 6 | "Almost nobody stops to wonder. Here's what it sees that you don't." | A HUD QUERY panel types the question, a SUBJECTS WHO ASKED counter falls from 8,000,000,000 to 0, then the panel turns into a depth scan with a progress bar |

  EP1, EP2 and EP5 keep the Roger recording, with "So let's find out" cut out (`video/tools/trim_vo.py`). EP3, EP4 and EP6 got new intro lines, re-voiced with Kokoro. The intro code is `drawIntro` in `video/engine/core.js` (shared everyday moment, plus the neon version) and the `THEMES.<style>.intro` functions at the end of `video/engine/themes.js`.
- **A different person in each episode:** EP1 Leila and Omar, EP2 Daniel, EP3 Sara, EP4 Hodan, EP5 Amina (kept, because the finished voiceover already says it), EP6 Yuki.
- **Longer, with more detail:** about 2 to 2¾ minutes each. EP1 adds offline queueing (30 days), push wake-up, metadata, the privacy trade-off and group rules. EP2 adds codecs, per-title encoding, the buffer and Open Connect filling overnight.

- **Every episode has its own editing style** (font, background, title, captions, step tracker, scene transitions, music and SFX), so the feed doesn't look copy-pasted. The styles live in `video/engine/themes.js`.

| Ep | Topic | Person | Style | Status |
|---|---|---|---|---|
| 1 | WhatsApp blue ticks | Leila → Omar | **chat**: dark chat wallpaper, app header with "typing…", captions as green sent bubbles, steps as tick pills, rounded Fredoka font, messages slide up, light marimba beat | `video/out/devtraps-ep1-whatsapp-blue-ticks.mp4` |
| 2 | Netflix starts in 1 second | Daniel | **cinema**: letterbox, film grain, left-aligned condensed Bebas titles with red bar, subtitle captions, steps as a video-player chapter scrubber, slow zoom-in cuts, dark trailer drums | `video/out/devtraps-ep2-netflix-one-second.mp4` |
| 3 | Forgot password | Sara | **terminal**: green console, typed prompt titles, `[ OK ]` progress log, glitch cuts, scanlines, synth arps | `video/out/devtraps-ep3-forgot-password.mp4` |
| 4 | Card approved abroad | Hodan | **travel**: light paper look, boarding-pass header, tape-label captions, steps as a flight route with a moving plane, stamp-in cuts, plucked-guitar groove | `video/out/devtraps-ep4-card-approved-abroad.mp4` |
| 5 | Charged twice | Amina | **neon**: the original marker + neon whiteboard look | `video/out/devtraps-ep5-charged-twice-v2.mp4` |
| 6 | Photo can't unlock Face ID | Yuki | **blueprint**: blue grid, HUD brackets, scan-line wipe cuts, `SCAN %` step panel, redacted-then-revealed captions, ambient pulse | `video/out/devtraps-ep6-photo-face-id.mp4` |
| 7 | Anthropic's Rattle language (news, 19 Dec 2026) | none | **editor**: dark code editor, file tabs, line-number gutter, titles typed as `//` comments with a cursor, captions in an autocomplete popup, steps as a PROOF OBLIGATIONS panel, status bar, tab-switch cuts, lo-fi electric-piano beat. Intro: the AI's code passes 1 test, a red squiggle asks IS IT ACTUALLY CORRECT?, "Checked by: 0 people", then `rattle build` starts proving. About 94 s, Kokoro am_michael at speed 1.08 | `video/out/devtraps-ep7-anthropic-rattle.mp4` |
| 8 | How Spotify picks songs you've never heard but love (21 Dec 2026) | none | **chalk**: dark green blackboard in a wooden frame with a chalk tray, everything drawn stroke by stroke in chalk with a chalk stick following the line, felt-eraser wipes between scenes, zoom punches on the big numbers, hand-lettered captions with chalk underlines, steps as THE RECIPE checklist, hype 126 BPM beat with chalk scratch and tap sounds. Fonts Cabin Sketch + Gochi Hand (Google Fonts, OFL). About 85 s, Kokoro am_michael at speed 1.1. Sources: spotify.com Understanding recommendations; Spotify Newsroom 13 Oct 2021, 2 May 2019, 30 Jun 2025; Quartz 21 Dec 2015; IEEE Spectrum 6 Sep 2016 | `video/out/devtraps-ep8-spotify-recommendations.mp4` |
| 8b | Same EP8 script and voice, whiteboard cut (21 Dec 2026) | none | **sketch**: clean white digital whiteboard with a dot grid (tldraw-like), crisp hand-drawn strokes in flat colors, a mouse cursor drawing each line, sticky notes for stamps, camera pans across the canvas between scenes, zoom punches, big sentence-case captions with a yellow highlighter on key words, whiteboard toolbar and page pill, no step list. Font Shantell Sans (Google Fonts, OFL). Rendered at 60 fps, CRF 15 slow, tune animation: `FPS=60 CRF=15 PRESET=slow TUNE=animation node render-node.js ep8b` | `video/out/devtraps-ep8-spotify-recommendations-whiteboard.mp4` |

### How a video is built

`video/engine/` holds the shared look: components, intro, captions, step list and layout. Each episode folder has `vo.wav`, `words.json` (word timings from ElevenLabs Scribe) and `scenes.js`, where scenes are tied to spoken phrases, not seconds.

    cd video
    ffmpeg -i ep1/vo.mp3 -ar 44100 -ac 1 ep1/vo.wav   # vo.wav is not committed; rebuild it from vo.mp3 (all six episodes)
    python3 tools/kokoro_vo.py ep3 am_michael      # free voice: scripts/vo/ep3.txt -> ep3/vo_raw.wav + words.json
    node render.js ep1 --preview 10,40,90   # stills in ep1/build/
    node render-node.js ep7 --preview 5,30  # same engine without a browser (npm i @napi-rs/canvas), for machines where Chromium can't be installed
    KOKORO_SPEED=1.08 python3 tools/kokoro_vo.py ep7 am_michael   # optional speed, default 1.0
    node render.js ep1                       # ep1/build/video.mp4
    python3 audio.py ep1                     # music + sfx + voice -> ep1/build/mix.wav
    ffmpeg -i ep1/build/video.mp4 -i ep1/build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/ep1.mp4

---

# v3 (superseded)

Format reference: KodeKloud's system design explainer (Mysocial idea 3081, format only, never the topic).

## What changed in v3

- **Cold open with stakes.** Every video opens on a moment the viewer has lived ("you just paid twice"), then the question. Stakes first, curiosity second.
- **Punch rhythm.** Short, short, long. Three-word lines hit like beats. No sentence over ~18 words.
- **"You", not "users".** Amina is the example, but the viewer is the one at risk.
- **Pattern interrupts.** A hard "WAIT." or "Plot twist." every ~25 seconds, with a sound hit and a screen flash.
- **The trap is the climax.** The "here's what most people get wrong" beat is moved to about 60% in and gets the biggest visual moment.
- **Delivery cues** in `[brackets]` for the voice: `[fast]`, `[beat]` (half-second pause), `[low]`, `[punch]`. Words in CAPS get stressed.
- **Developer layer kept:** real terms in the VO, `DEV TAG` chips on screen, deep notes in the pinned comment.

## Production rules (every episode)

**Hook (0 to 2 s)** The first frame is already the question in huge text. No logo, no intro. VO line 1 is the viewer's own moment. On-screen text matches the VO word for word.

**Energy**
- Visual change every 1.5 to 3 s: box pops in, arrow fires, counter rolls, zoom punch.
- Each "but what if…" shows a red `?` with a glitch hit; it gets answered in the very next beat.
- Every scene change has a sound: whoosh on arrows, pop on boxes, a low "boom" on WAIT / Plot twist.
- Music: driving electronic beat under the voice, ducked to about a third of the voice level, a drop-out (silence) for one beat right before the trap.
- Burned-in captions, 2 to 3 words, key word in yellow, popped in with a slight scale bounce.

**Ending** The verdict in the last 8 to 10 s is something to *do*. Then a one-word comment question. Series tag `DEVTRAPS #N`. Last frame matches the first frame so the replay loops.

**Trust** Every number is published by the company or defined by a standard; sources in the pinned comment. Say "usually" where apps differ.

---

## EP 1: The second blue tick

**Cover:** THEIR PHONE WAS OFF. HOW DID IT TURN BLUE?
**Steps:** 1 SENT · 2 DELIVERED · 3 READ · 4 WHAT THE SERVER SEES

| # | VO | SCREEN |
|---|----|--------|
| 1 | [fast] Their phone was OFF all night. You woke up, and your message was BLUE. [beat] Who told WhatsApp? | Cover. Dark phone, then ticks snap blue. Red `?`. |
| 2 | Amina texts Yusuf: "you up?" Before it even leaves her phone, it's locked. Only Yusuf's phone has the key. | Bubble gets a padlock. `DEV TAG: Signal Protocol · E2EE` |
| 3 | Her phone keeps ONE pipe open to WhatsApp, all day. The message flies up it with a tracking number. | Glowing pipe. Bubble tagged `id: 3EB0C4…`. `DEV TAG: persistent socket · Noise Protocol` |
| 4 | Server's got it. ONE grey tick. That's all it means. | Step 1. Tick pops. |
| 5 | But Yusuf's phone is dead. So the server holds the locked message. Like a post office holding your parcel. For up to THIRTY days. | OFFLINE QUEUE box, timer "30 days". Red `?`. |
| 6 | Morning. Yusuf's phone wakes up. Apple or Google pokes it. It grabs the message. | Bell `APNs / FCM` → phone. Message drops in. |
| 7 | And then his phone snitches. [punch] "I've got 3EB0C4." Second grey tick. | `ACK id: 3EB0C4` fires back. Step 2. `DEV TAG: delivery receipt` |
| 8 | He opens the chat. Another one: "READ 3EB0C4." Blue. | `READ` fires back. Step 3. Ticks go blue with a flash. |
| 9 | [low] WAIT. [beat] The server can't read your messages. But it carries every one of those receipts. So it knows WHEN you read it. And WHO you talk to. It never needs to know WHAT you said. | Boom + flash. Server: locked envelope, but a clock and two contacts glow red. Step 4. `DEV TAG: content encrypted · metadata visible` |
| 10 | Turned read receipts off? Your phone stops sending "read", and you stop seeing everyone else's. But NOT in groups. And NOT when you play a voice note. | Toggle flips. Two red stamps: "GROUPS", "VOICE NOTES". |
| 11 | In a group, it only goes blue when EVERY single person has read it. | 4 avatars, blue only after the 4th. |
| 12 | [punch] Grey, the server has it. Two grey, their phone has it. Blue, their EYES have it. And it's their phone telling on them. Not WhatsApp guessing. [beat] Did you know groups ignore your setting? Yes or no. | Summary panel. `DEVTRAPS #1` |

**Caption:** Your phone is snitching on you 👀 #devtraps
**Hashtags:** #whatsapp #systemdesign #encryption #softwareengineering #techexplained #howitworks #coding #backend
**Pinned comment:** Dev notes: E2EE uses the Signal Protocol; client↔server uses Noise Pipes. Receipts reference the message ID. Offline: server queue + push (APNs/FCM). Undelivered messages are deleted after 30 days (WhatsApp FAQ). Read receipts can't be disabled for groups or played voice messages.

---

## EP 2: 5 GB, playing in one second

**Cover:** YOU'VE NEVER DOWNLOADED A NETFLIX MOVIE
**Steps:** 1 CHUNKS · 2 QUALITY LADDER · 3 BUFFER · 4 A BOX NEAR YOU

| # | VO | SCREEN |
|---|----|--------|
| 1 | [fast] A movie can be FIVE gigabytes. You press play. [beat] One second. It's playing. [punch] HOW? | Cover. "5 GB" block, then instant play. Red `?`. |
| 2 | Here's the thing. You're not downloading the movie. You never were. | Giant block cracks. |
| 3 | Netflix already chopped it into tiny pieces. A few seconds each. Your app grabs the first few, and boom, it's playing. | Block shatters into `seg_0001…`. Step 1. `DEV TAG: segmented streaming · DASH` |
| 4 | And every piece comes in MANY versions. Blurry. HD. 4K. Different formats for every device. They even tune the compression per show. A cartoon needs way fewer bits than an explosion. | Ladder 480p → 4K. Step 2. `DEV TAG: H.264 · HEVC · VP9 · AV1 · per-title encoding` |
| 5 | So which version do YOU get? Your player is watching two numbers. How fast pieces arrive. And how many seconds it has saved up. | Two gauges roll: `6 Mbps`, `buffer 4s`. Red `?`. |
| 6 | Start of the movie? Nothing saved yet. So it plays it SAFE. Low quality, fast. Then it climbs. That blurry first few seconds? That's not your Wi-Fi failing. That's your player being smart. | Buffer fills. Arrow climbs ladder. Step 3. `DEV TAG: adaptive bitrate (ABR)` |
| 7 | [low] WAIT. [beat] New season drops. MILLIONS press play. Same night. Same minute. Why doesn't Netflix just… melt? | Boom. Crowd → one server, server shakes. Red `?`. |
| 8 | Because the movie isn't coming from Netflix. It's coming from a box INSIDE your internet provider. Netflix puts its own servers there, Open Connect, and fills them overnight with what people will watch tomorrow. | Map. Far server greys out. `OPEN CONNECT @ YOUR ISP` lights up. Moon: "filled overnight". Step 4. `DEV TAG: OCA · proactive caching` |
| 9 | The menus, the recommendations? Cloud. The actual video? Probably a few kilometres from your couch. | Split: `control plane: AWS` / `data plane: Open Connect`. |
| 10 | [punch] You don't download the movie. You download the next few seconds. From down the street. Over. And over. [beat] Did you know that blur was on purpose? Yes or no. | Summary. `DEVTRAPS #2` |

**Caption:** You've never actually downloaded a Netflix movie 🍿 #devtraps
**Hashtags:** #netflix #systemdesign #streaming #cdn #softwareengineering #techexplained #howitworks #backend
**Pinned comment:** Dev notes: segmented adaptive streaming (DASH-style), per-title/per-shot encoding, H.264/HEVC/VP9/AV1. ABR weighs throughput and buffer level. Video comes from Open Connect Appliances embedded in ISPs, filled off-peak; control plane on AWS.

---

## EP 3: Why "Forgot password" never tells you your password

**Cover:** IF AN APP CAN EMAIL YOU YOUR PASSWORD, RUN
**Steps:** 1 HASH · 2 SALT · 3 SLOW ON PURPOSE · 4 THE RESET LINK

| # | VO | SCREEN |
|---|----|--------|
| 1 | [fast] You forgot your password. The app KNOWS it's you. [beat] So why won't it just TELL you? | Cover. Inbox "Reset your password". Red `?`. |
| 2 | Because if it's built right, the app doesn't know your password either. | Server with a giant `?`. |
| 3 | Amina signs up: "sunflower22". The app throws it in a blender. A one-way blender. Password in, scramble out. And you can NEVER un-blend it. That scramble is a hash. That's all they save. | "sunflower22" → BLENDER → scramble. Reverse arrow smashed. Step 1. `DEV TAG: one-way hash` |
| 4 | She logs in. Blend what she typed. Compare scrambles. Match? She's in. Real password never needed. | Two scrambles, green check. |
| 5 | But wait. A MILLION people use "123456". Same password, same scramble. Crack one, crack a million. | Wall of identical scrambles, one turns red, all turn red. Red `?`. |
| 6 | So every user gets a random extra bit mixed in first. A salt. Same password, totally different scramble. And the salt isn't even secret. It sits right next to the hash. | Salt shaker. Scrambles all change. Step 2. `DEV TAG: per-user salt · kills rainbow tables` |
| 7 | [low] Now here's where developers mess up. [beat] Normal hashes, like SHA-256, are built to be FAST. One gaming GPU can try BILLIONS of guesses a second. | Boom. GPU spins, counter rolls past "1,000,000,000/s". Red stamp `SHA-256 ✗ for passwords` |
| 8 | Password hashes are slow ON PURPOSE. Bcrypt. Scrypt. Argon2. A login takes a split second. You'd never notice. But for a hacker trying billions? Hours become YEARS. | Counter crawls. Step 3. `DEV TAG: Argon2id · bcrypt cost=12` + `$2b$12$` `salt(22)` `hash(31)` |
| 9 | So when you forget it, there's nothing to send. They email you a long random link instead. It dies in minutes. Works once. And they only store a hash of THAT too. | Link, timer "15 min", "1×". Step 4. `DEV TAG: random token ≥128 bits · stored hashed · single use` |
| 10 | Notice it says "IF that email exists, we sent a link"? Even when it doesn't? That's so nobody can use it to check who has an account. | Real email vs fake email, same message. `DEV TAG: prevents user enumeration` |
| 11 | [punch] So if a site EVER emails you your actual password, they stored it readable. They get hacked, YOU get hacked. Change it today. Never reuse it. [beat] Has a site ever sent you your password? Yes or no. | "Your password is: sunflower22", flashing red. `DEVTRAPS #3` |

**Caption:** If an app can email you your password, run 🚩 #devtraps
**Hashtags:** #cybersecurity #passwords #webdevelopment #softwareengineering #backend #techexplained #infosec #coding
**Pinned comment:** Dev notes: Argon2id (OWASP's first choice), scrypt or bcrypt, never plain SHA-256/MD5. Unique salt per user. Reset tokens: CSPRNG, store the hash, short expiry, single use, kill sessions after reset, same response whether the account exists or not.

---

## EP 4: Approved in 2 seconds, in another country

**Cover:** NO MONEY MOVES WHEN IT SAYS "APPROVED"
**Steps:** 1 CAFÉ'S BANK · 2 CARD NETWORK · 3 YOUR BANK · 4 MONEY MOVES LATER

| # | VO | SCREEN |
|---|----|--------|
| 1 | [fast] Another country. You tap your card. TWO seconds. "Approved." [beat] Your bank is thousands of kilometres away. Who said yes? | Cover. Tap, green check, far bank. Red `?`. |
| 2 | Let's slow those two seconds WAY down. | Clock rewinds "2.0s", slow-mo effect. |
| 3 | First, the chip makes a one-time code. Just for THIS payment. Mixes the amount, a random number from the terminal, a counter, and signs it with a secret key that never leaves the chip. Steal the card number? Useless without it. | Chip → `ARQC 7F3A…`, next tap → new code. `DEV TAG: EMV cryptogram · amount + unpredictable number + counter` |
| 4 | Request goes to the café's bank. | Arrow → CAFÉ'S BANK. Step 1. `DEV TAG: acquirer` |
| 5 | They've never heard of you. But your card number says Visa or Mastercard. So off it goes. | Arrow → CARD NETWORK. Step 2. |
| 6 | And they talk in a message format older than most developers. Still runs most card payments on Earth. It's literally a code: "0100. Can she pay four euros?" | Message card `0100 · 4.00 EUR · ****1234`. `DEV TAG: ISO 8583 · MTI 0100 / 0110` |
| 7 | Your bank gets it. Three checks, milliseconds. Is the chip code real? Is the money there? And… is this actually YOU? | YOUR BANK, three boxes tick. Step 3. `DEV TAG: issuer` |
| 8 | That last one's an AI fraud score. Coffee abroad, right after you booked a flight? Normal. A TV in a THIRD country an hour later? Blocked. That's why your card dies on holiday. | Meter green for coffee, slams red for TV. |
| 9 | "0110. Approved." All the way back. And if your bank is down? The network can approve small payments FOR it. | Green `0110` races back. `DEV TAG: stand-in processing` |
| 10 | [low] Plot twist. [beat] No money moved. Not a cent. That was a PROMISE. The real money moves later, in batches, usually a day or a few. That's your "pending". | Boom. Coins frozen, calendar flips, coins finally move. Step 4. `DEV TAG: authorization ≠ clearing & settlement` |
| 11 | [punch] Approved means your bank PROMISED. Paid comes later. And abroad, when the machine asks "pay in your home currency?", say NO. Pick local. "Home currency" usually means a worse rate. [beat] Did you know that one? Yes or no. | Terminal: "EUR ✅" vs "USD ❌". `DEV TAG: dynamic currency conversion` `DEVTRAPS #4` |

**Caption:** No money moves when your card says "approved" 💳 #devtraps
**Hashtags:** #payments #fintech #systemdesign #softwareengineering #travelhacks #techexplained #banking #howitworks
**Pinned comment:** Dev notes: EMV chip/contactless produces an ARQC from transaction data, terminal unpredictable number and ATC. Auth flows acquirer → network → issuer, typically ISO 8583 (0100/0110). Networks can stand in if the issuer is down. Clearing and settlement happen later. DCC usually adds a markup.

---

## EP 5: The internet cut out. Were you charged twice?

**Cover:** YOU PRESSED PAY. IT FROZE. DID YOU JUST PAY TWICE?
**Steps:** 1 LOST REPLY · 2 RETRY · 3 IDEMPOTENCY KEY · 4 THE RACE

| # | VO | SCREEN |
|---|----|--------|
| 1 | [fast] You hit PAY. The Wi-Fi dies. The app just… spins. [beat] Do you press it again? | Cover. Spinner, "PAY $50", Wi-Fi icon snaps. Red `?`. |
| 2 | [punch] Careful. Because "it timed out" does NOT mean "it failed." | Text slam: `TIMEOUT ≠ FAILED` |
| 3 | Watch. Amina's payment reaches the server. Server charges her card. Fifty bucks. GONE. Then the reply? Lost on the way back. | Request → SERVER: "CHARGED $50". Reply arrow snaps in half. Step 1. |
| 4 | Her phone heard nothing. As far as it knows, nothing happened. So it tries again. | "Retrying…". Step 2. `DEV TAG: retry + exponential backoff` |
| 5 | And if the server thinks that's a NEW payment? Fifty… plus fifty. A hundred dollars. For one order. | Second charge, total rolls to "$100" in red. Red `?`. |
| 6 | So good apps do one tiny thing. Before sending ANYTHING, the app makes a random ID for this one payment. Every retry carries the SAME ID. That's an idempotency key. Fancy word. Simple idea: do it twice, same result as once. | Label `Idempotency-Key: 8f3a2c…` slaps onto the request. Step 3. `DEV TAG: client-generated UUID v4` |
| 7 | Server writes that key down WITH the result. Key shows up again? No new charge. It just replays the same answer. "Already done. Here you go." | Server table `8f3a2c → 200 OK · ch_123`. Retry hits the table, same reply. |
| 8 | [low] Now here's the trap most tutorials skip. [beat] Two retries. Same EXACT millisecond. Both check. Both see nothing. Both charge. | Boom + music drop. Two arrows race in side by side, both pass. Red `?`. Step 4. |
| 9 | The fix? Claim the key FIRST, with a database rule: this key must be unique. One request wins. The other waits, and gets the same answer. Same key with a different amount? Rejected. | `UNIQUE(idempotency_key)` lock slams. One arrow through, one waits. `DEV TAG: unique constraint · same key + different body → error` |
| 10 | Stripe does exactly this. Keeps those keys for at least 24 hours. | Card: `Stripe · Idempotency-Key header · ≥24h` |
| 11 | And greying out the Pay button? Not the fix. The danger was never the second tap. It's the lost reply. | Disabled button, big red X. |
| 12 | [punch] Builders: anything that touches money needs an idempotency key. Everyone else: app spinning? Check your payment history BEFORE you tap again. [beat] Ever been charged twice? Yes or no. | Summary panel. `DEVTRAPS #5` |

**Caption:** Pressed pay, app froze, pressed again… 😬 #devtraps
**Hashtags:** #systemdesign #backend #payments #softwareengineering #api #fintech #coding #systemdesigninterview
**Pinned comment:** Dev notes: generate the key client-side and persist it before the first attempt. Server: insert the key under a unique constraint before doing work, store the response, replay it on repeat, reject same key + different payload. Retry with exponential backoff and jitter. Stripe documents the Idempotency-Key header and prunes keys after 24h.

---

## EP 6: Your face unlocks it. A photo of your face doesn't.

**Cover:** A PHOTO CAN'T UNLOCK AN IPHONE. YOURS? MAYBE.
**Steps:** 1 30,000 DOTS · 2 DEPTH MAP · 3 NEVER LEAVES THE PHONE · 4 THE CHEAP-PHONE TRAP

| # | VO | SCREEN |
|---|----|--------|
| 1 | [fast] Your phone opens for your face. [beat] So why doesn't it open for a PHOTO of your face? | Cover. Face ✓, photo ✗. Red `?`. |
| 2 | Because it isn't looking at you. It's MEASURING you. | Amina facing phone. Ruler sweeps. |
| 3 | On an iPhone, a tiny projector fires over THIRTY THOUSAND invisible infrared dots at your face. Plus an invisible light, so it works in total darkness. | Dot fan sprays onto face outline. Step 1. `DEV TAG: TrueDepth · dot projector · flood illuminator` |
| 4 | An infrared camera watches those dots bend over your nose, your cheeks, your eyes. And builds you in 3D. A depth map. | Dots become a 3D mesh, rotating. Step 2. `DEV TAG: IR camera · depth map` |
| 5 | A photo? Flat. Every dot lands flat. No nose. No depth. No entry. | Dots on flat rectangle. "FLAT". Red X. |
| 6 | It even checks your eyes are open and looking at the screen. So nobody unlocks it while you sleep. | Open eyes ✓, closed eyes ✗. `DEV TAG: attention detection` |
| 7 | And your face is never saved as a picture. It becomes numbers. Locked in a separate chip. Apps never see them. Apple never sees them. Apps just get "yes" or "no". | Mesh → numbers → CHIP with padlock. Cloud crossed out. App gets "✓". Step 3. `DEV TAG: Secure Enclave · on-device only` |
| 8 | Apple's odds a random stranger gets in? About ONE in a MILLION. Worse for identical twins. | "1 : 1,000,000" rolls in. "twins" note. |
| 9 | [low] Now here's the trap. [beat] Lots of phones don't HAVE those dots. Their face unlock is just… the selfie camera. A flat picture. | Boom. Cheap phone, just a lens. Step 4. Red `?`. |
| 10 | Android grades every unlock method. Strong. Weak. Convenience. Weak face unlock opens your home screen fine, but banking apps that demand STRONG won't take it. That's why your bank app suddenly wants your fingerprint. | Three bars `Class 3 STRONG / Class 2 WEAK / Class 1 CONVENIENCE`. Bank app only accepts Class 3. `DEV TAG: BiometricPrompt · BIOMETRIC_STRONG` |
| 11 | Some phones, like Google's Pixel 8, hit "strong" with just a camera and smart AI. But plenty of cheaper ones? A good photo or video can still get in. | Pixel badge "Class 3 ✓". Cheap phone unlocks for a photo, red alarm. |
| 12 | [punch] 3D face unlock MEASURES you. Cheap 2D face unlock just LOOKS at you. No dots on your phone? Use fingerprint or PIN for anything that matters. [beat] Does your phone have the dots? Yes or no. | Summary 3D vs 2D. `DEVTRAPS #6` |

**Caption:** Why a photo can't unlock an iPhone… but might unlock yours 📸 #devtraps
**Hashtags:** #faceid #cybersecurity #android #iphone #techexplained #softwareengineering #howitworks #privacy
**Pinned comment:** Dev notes: Face ID uses TrueDepth (30,000+ IR dots, IR camera, flood illuminator); the template is processed on-device and protected by the Secure Enclave. Apple quotes ~1 in 1,000,000 false match. Android grades biometrics Class 3 (Strong), 2 (Weak), 1 (Convenience); BIOMETRIC_STRONG needs Class 3. Pixel 8 face unlock is Class 3.

---

## Posting order

EP 5 → EP 3 → EP 4 → EP 1 → EP 6 → EP 2. EP 5 has the strongest "this happened to me" hook and the most developer-save value.

---

## EP 7: Rattle, code that has to prove it works (news episode)

**Cover:** CODE THAT HAS TO PROVE IT WORKS
**Steps:** 1 RATTLE · 2 PROMISES · 3 PROOF · 4 DOWN TO BYTES · 5 THE CATCH
**Voiceover:** `scripts/vo/ep7.txt`

**Caption:** Anthropic just released a programming language where your code has to PROVE it works 🦀✅ #devtraps
**Hashtags:** #anthropic #rattle #programming #ai #rust #formalverification #softwareengineering #coding #techexplained #devtraps
**Pinned comment:** Dev notes: Rattle is a Rust-like, dependently typed language from Anthropic (github.com/anthropics/rattle, Apache 2.0). Functions carry requires/ensures contracts written in AnTT, Anthropic's proof assistant; contracts become proof obligations checked at compile time, and the verified backends prove they keep the program's meaning down to x86 Linux machine code (source to MIR is still trusted; proofs end at a model of x86 and Linux). Two Agent Skills in skills/ let an AI model help write code and proofs. Release: verified zlib, verified ray tracer, 230,000+ Mathlib theorems checked, an x86 model that boots Linux and runs Doom. Needs x86-64 Linux, 32 GB RAM to build, first build 4 to 6 h on 12 cores. Research preview: not maintained, not security audited, known holes, not for production.
