# @im.devtraps: Season 1 scripts (v2)

Format reference: KodeKloud's system design explainer (saved in Mysocial as idea 3081, format only, never the topic).

**Two audiences, two layers, one video.**
- **The story layer (VO):** Amina, everyday comparisons, short spoken sentences. A non-developer follows about 70% of the video from the voice alone.
- **The developer layer:** the real names, formats and numbers. It shows up in two places:
  1. **In the VO,** named once and explained in the same breath ("a hash, a one-way blender").
  2. **On screen as `DEV TAG` chips:** small monospace labels on the diagram (`ISO 8583 · MTI 0100`, `Argon2id`, `Idempotency-Key: 8f3a…`). Developers pause to read them; everyone else ignores them. This is what makes devs save and share.
- **The pinned comment** carries the deep detail that didn't fit, so the comments become the "senior engineer" section.

Length: 85 to 110 seconds (about 230 to 280 spoken words). The reference ran 178 s and beat its creator's usual views 2×, so depth isn't a problem when every line opens the next question.

---

## Production rules (apply to every episode)

**Hook (0 to 2 s)**
- The first frame is already the question in big text. No logo, no "hey guys", no intro.
- The VO's first sentence is the question, and it must be something the viewer has *personally* seen (blue ticks, a spinner, "pending").
- Big on-screen text matches the spoken hook word for word, because many people start with the sound off.

**Retention**
- Something on screen changes every 2 to 4 seconds: a box lights up, an arrow moves, a number counts. A still frame longer than 4 s loses people.
- **Open loop:** every "but what if…" is shown as a red `?` on screen and only resolved in the next beat.
- **Mid-video re-hook** around 40 to 50% in ("And here's the part most people miss…" / "But here's the trap."). That's where viewers usually drop.
- The steps panel (1 to 4) stays visible so people see how far along they are and that there's a payoff coming.
- Burned-in captions, 2 to 4 words at a time, with the key word highlighted in yellow.

**Ending**
- The verdict comes in the last 8 to 10 seconds, and it's a *usable* takeaway (what to check, what to do), not a summary.
- End with a specific comment question that's easy to answer in one word, not "thoughts?".
- No "like and subscribe". A series tag on screen instead: `DEVTRAPS #1`. Series make people visit the profile.
- Last frame visually matches the first frame (same title card), so the loop feels seamless when TikTok replays it.

**Trust**
- Every number in the VO must be one the company itself published or a standard defines. Sources go in the pinned comment.
- Say "for example" or "often" where it really varies between apps. Devs will call out anything stated as universal that isn't.

**Posting kit per episode:** cover text, TikTok caption, hashtags, pinned comment. Included under every script.

---

## EP 1: The second blue tick

**Cover:** HOW DOES WHATSAPP KNOW YOU READ IT?
**Steps panel:** 1 SENT · 2 DELIVERED · 3 READ · 4 WHAT THE SERVER SEES

| # | VO | SCREEN |
|---|----|--------|
| 1 | Your friend's phone was off all night. So how did WhatsApp know the exact second they read your message? | Cover title. Two phones, one dark. Red `?`. |
| 2 | Amina sends Yusuf "you up?". Before it leaves her phone, it's locked with end-to-end encryption, so only Yusuf's phone has the key to open it. | Amina, bubble gets a padlock. `DEV TAG: Signal Protocol` |
| 3 | Her phone keeps one connection open to WhatsApp's servers all the time. The message goes up that pipe, and every message carries a unique ID, like a tracking number. | One glowing pipe phone→SERVER. Bubble labelled `id: 3EB0C4…`. `DEV TAG: persistent socket · Noise Protocol` |
| 4 | When the server has it, Amina sees one grey tick. That only means: the server got it. | Step 1. One grey tick. |
| 5 | But Yusuf's phone is off. So the server keeps the locked message in a queue, like a post office holding a parcel. WhatsApp says it holds undelivered messages for up to 30 days. | Message sits in OFFLINE QUEUE box. Timer "30 days". Red `?`. |
| 6 | In the morning Yusuf's phone comes online. Apple or Google's push service gives it a nudge, it reconnects, and pulls the message down. | Small bell from `APNs / FCM` to Yusuf's phone. Message moves down. |
| 7 | Now his phone sends a tiny message back, pointing to that tracking number: "I have 3EB0C4". That's the second grey tick. | `ACK id: 3EB0C4` arrow back to server, then to Amina. Step 2. Two grey ticks. `DEV TAG: delivery receipt` |
| 8 | He opens the chat, and his phone sends one more: "read 3EB0C4". Blue. | `READ id: 3EB0C4` arrow. Step 3. Ticks turn blue. |
| 9 | **And here's the part most people miss.** The server can't read your message. But it carries every receipt. So it knows *when* you read it, and who you talk to, even if it never knows *what* you said. | Server sees locked envelope, but a clock icon and two contact icons glow. Step 4. `DEV TAG: content encrypted · metadata visible` |
| 10 | Turning off read receipts stops your phone sending "read", and you stop seeing other people's too. But it doesn't apply in group chats, or when you play a voice message. | Toggle flips. Small exceptions list: "groups", "voice notes". |
| 11 | In a group, the ticks only turn blue when everyone has read it. | Group of 4, ticks go blue only when the 4th reads. |
| 12 | **Verdict:** grey is the server, two grey is their phone, blue is their eyes. And the receipt comes from *their* phone, not from WhatsApp guessing. Did you know read receipts still work in groups? Yes or no. | Summary panel. `DEVTRAPS #1` |

**Caption:** Your phone is snitching on you 👀 How WhatsApp's ticks actually work, even when the other phone was off all night. #devtraps
**Hashtags:** #whatsapp #systemdesign #encryption #softwareengineering #techexplained #howitworks #coding #backend
**Pinned comment:** Dev notes: E2EE uses the Signal Protocol; the client↔server link uses Noise Pipes. Receipts reference the message ID. Offline delivery: server queue + push via APNs/FCM to wake the app. Undelivered messages are deleted after 30 days (WhatsApp FAQ). Read receipts can't be disabled for groups or played voice messages.

---

## EP 2: 5 GB, playing in one second

**Cover:** HOW DOES NETFLIX START IN 1 SECOND?
**Steps panel:** 1 CHUNKS · 2 QUALITY LADDER · 3 BUFFER · 4 A BOX NEAR YOU

| # | VO | SCREEN |
|---|----|--------|
| 1 | A movie in high quality can be several gigabytes. So why does it start playing about a second after you press play? | Cover. A huge "5 GB" block, a slow loading bar. Red `?`. |
| 2 | Amina presses play. She thinks she's downloading one big file. She isn't. | Amina, TV, giant block. |
| 3 | Long before she pressed play, Netflix cut the movie into small pieces, each only a few seconds long. Her player starts as soon as the first few arrive. | Block shatters into a row of chunks `seg_0001.mp4 …`. Step 1. `DEV TAG: segmented streaming · DASH` |
| 4 | And each piece exists in many versions. Blurry, HD, 4K, plus different compression formats for different devices. Netflix even tunes the compression per title, because a cartoon needs fewer bits than an action movie. | Ladder: 480p · 720p · 1080p · 4K. Codec chips. Step 2. `DEV TAG: H.264 · HEVC · VP9 · AV1 · per-title encoding` |
| 5 | So which version does Amina get? Her player watches two numbers: how fast pieces are downloading, and how many seconds of video it already has saved up. | Two gauges: `throughput 6 Mbps` and `buffer 4s`. Red `?`. |
| 6 | At the start the buffer is empty, so it plays it safe with a lower quality that arrives fast. As the buffer fills, it climbs to sharper versions. That's why the first few seconds look blurry. | Buffer bar filling. Arrow climbs the ladder. Step 3. `DEV TAG: adaptive bitrate (ABR)` |
| 7 | **But here's the real problem.** What happens when millions of people press play on the same new show the same night? | Crowd all pointing to one far server. Red `?`. |
| 8 | Netflix built its own delivery network called Open Connect. It puts Netflix servers inside internet providers, close to where people live, and fills them with the shows people are likely to watch, usually overnight when the network is quiet. | Map. Far server greys out. `OPEN CONNECT BOX @ YOUR ISP` lights up. Moon icon: "filled overnight". Step 4. `DEV TAG: OCA · proactive caching` |
| 9 | The app, the browsing, the recommendations run in the cloud. But the video itself mostly comes from that box nearby. | Split: `control plane: AWS` / `data plane: Open Connect`. |
| 10 | **Verdict:** you never download the movie. You download the next few seconds, from a box nearby, again and again. If it's blurry at the start, that's not your internet failing. It's the player being careful. Did you know that? Yes or no. | Summary panel. `DEVTRAPS #2` |

**Caption:** You've never actually downloaded a Netflix movie 🍿 Here's what happens in the 1 second after you press play. #devtraps
**Hashtags:** #netflix #systemdesign #streaming #cdn #softwareengineering #techexplained #howitworks #backend
**Pinned comment:** Dev notes: Netflix uses segmented adaptive streaming (DASH-style), per-title/per-shot encoding, codecs including H.264, HEVC, VP9 and AV1. The ABR algorithm weighs throughput and buffer level. Video is served from Open Connect Appliances embedded in ISPs and filled during off-peak hours; the control plane runs on AWS.

---

## EP 3: Why "Forgot password" never tells you your password

**Cover:** WHY CAN'T THEY JUST EMAIL MY PASSWORD?
**Steps panel:** 1 HASH · 2 SALT · 3 SLOW ON PURPOSE · 4 THE RESET LINK

| # | VO | SCREEN |
|---|----|--------|
| 1 | You forgot your password. The app clearly knows who you are. So why won't it just tell you what it was? | Cover. Inbox: "Reset your password". Red `?`. |
| 2 | Because a well-built app doesn't know your password either. | Server with a question mark. |
| 3 | When Amina signs up with "sunflower22", the app runs it through a hash. Think of a one-way blender. Password in, scramble out. You can't un-blend it. Only the scramble is saved. | "sunflower22" → BLENDER → scramble. Backward arrow with red X. Step 1. `DEV TAG: one-way hash` |
| 4 | When she logs in, the app blends what she typed and compares the two scrambles. Match, she's in. It never needed the real password. | Two scrambles, green check. |
| 5 | But what if a million people use "123456"? Their scrambles would all be identical. Crack one, crack them all. | Identical scrambles, one goes red, all go red. Red `?`. |
| 6 | So before blending, the app adds a random value, different for every user, called a salt. Same password, totally different scramble. The salt isn't secret, it's stored right next to the scramble. | Salt shaker. Same password → different scrambles. Step 2. `DEV TAG: per-user salt · defeats rainbow tables` |
| 7 | **And here's what most developers get wrong.** Normal hashes like SHA-256 are built to be fast. A gaming graphics card can try billions of guesses a second against them. | GPU icon spinning, counter "1,000,000,000+/s". Red warning: `SHA-256 ✗ for passwords` |
| 8 | Password hashes are slow on purpose: bcrypt, scrypt, or the current favourite, Argon2. One login takes a fraction of a second, which you never notice. But for an attacker trying billions, it turns hours into years. | Counter drops to a crawl. Step 3. `DEV TAG: Argon2id · bcrypt cost=12` with a real format: `$2b$12$` + `salt(22)` + `hash(31)` |
| 9 | So when you forget it, there's nothing to send. Instead the app creates a long random code, emails it to you as a link, saves only a hash of that code too, and makes it expire in minutes and work exactly once. | Email link, timer "15 min", "1×" badge. Step 4. `DEV TAG: random token ≥128 bits · stored hashed · single use` |
| 10 | Good apps also say "If that email exists, we've sent a link", even when it doesn't, so nobody can use the form to check who has an account. | Two screens, same message for real and fake email. `DEV TAG: prevents user enumeration` |
| 11 | **Verdict:** if a site ever emails you your actual password, it stored it in a way that can be read. If they get hacked, so do you. Change it today, and never reuse it. Has a site ever emailed you your password? Yes or no. | Email "Your password is: sunflower22" with flashing red. `DEVTRAPS #3` |

**Caption:** If an app can email you your password, run 🚩 What actually happens when you hit "Forgot password". #devtraps
**Hashtags:** #cybersecurity #passwords #webdevelopment #softwareengineering #backend #techexplained #infosec #coding
**Pinned comment:** Dev notes: store passwords with Argon2id (OWASP's first choice), scrypt or bcrypt, never plain SHA-256/MD5. Use a unique salt per user. Reset tokens: CSPRNG, store the hash, short expiry, single use, invalidate sessions after reset, and return the same response whether the account exists or not.

---

## EP 4: Approved in 2 seconds, in another country

**Cover:** WHO SAYS "APPROVED" WHEN YOU TAP YOUR CARD?
**Steps panel:** 1 CAFÉ'S BANK · 2 CARD NETWORK · 3 YOUR BANK · 4 MONEY MOVES LATER

| # | VO | SCREEN |
|---|----|--------|
| 1 | Amina's on holiday. She taps her card for a coffee and two seconds later: approved. Her bank is in another country. So who said yes? | Cover. Amina, terminal, a far-away bank. Red `?`. |
| 2 | Let's slow those two seconds down. | Clock rewinding "2.0s". |
| 3 | First, her card's chip creates a one-time code just for this payment. It mixes the amount, a random number from the terminal, and a counter, signed with a secret key that never leaves the chip. Copying her card number doesn't give you that key. | Chip → code `ARQC 7F3A…`. Next tap → different code. `DEV TAG: EMV cryptogram (ARQC) · amount + unpredictable number + counter` |
| 4 | The terminal sends the request to the café's bank. | Arrow → CAFÉ'S BANK. Step 1. `DEV TAG: acquirer` |
| 5 | That bank doesn't know Amina. But the card number tells it which network to use, Visa or Mastercard. | Arrow → CARD NETWORK. Step 2. |
| 6 | Banks and networks talk in a message format that's decades old and still runs most card payments in the world. The request is literally a message with a code: "0100, may she pay 4 euros?" | Message card: `0100 · amount 4.00 EUR · card ****1234`. `DEV TAG: ISO 8583 · MTI 0100 / 0110` |
| 7 | The network routes it to Amina's bank. Her bank checks: is the chip code real, is there enough money, and does this look like her? | YOUR BANK, three checkboxes. Step 3. `DEV TAG: issuer` |
| 8 | That last one is a fraud model scoring the payment in milliseconds. A coffee abroad right after she booked a flight looks normal. A TV in a third country an hour later doesn't. That's why cards sometimes get blocked when you travel. | Fraud meter green for coffee, red for TV. |
| 9 | The answer, "0110, approved", travels all the way back. If her bank is down, the network can even approve small payments on its behalf. | Green `0110 APPROVED` back along every arrow. Small note: `DEV TAG: stand-in processing` |
| 10 | **Plot twist: no money moved.** That was only a promise. The real money is settled later in batches, usually in a day or a few, and that's why your app says "pending". | Coins frozen, calendar flips, then coins move. Step 4. `DEV TAG: authorization ≠ clearing & settlement` |
| 11 | **Verdict:** approved means your bank promised you can pay. Paid comes later. And bonus trap: when a card machine abroad asks "pay in your home currency?", choose the local one. The "home currency" option usually comes with a worse exchange rate. Did you know that? Yes or no. | Terminal screen: "EUR" ✅ vs "USD" ❌. `DEV TAG: dynamic currency conversion` `DEVTRAPS #4` |

**Caption:** No money moves when your card says "approved" 💳 The 2 seconds explained, plus the trap that costs you money abroad. #devtraps
**Hashtags:** #payments #fintech #systemdesign #softwareengineering #travelhacks #techexplained #banking #howitworks
**Pinned comment:** Dev notes: chip and contactless payments use EMV; the card produces an ARQC cryptogram from transaction data, a terminal unpredictable number and the ATC. Authorization flows acquirer → network → issuer, typically as ISO 8583 messages (0100 request / 0110 response). Networks can stand in if the issuer is unavailable. Clearing and settlement happen later in batches. DCC usually adds a markup.

---

## EP 5: The internet cut out. Were you charged twice?

**Cover:** YOU PRESSED PAY. THE APP FROZE. NOW WHAT?
**Steps panel:** 1 LOST REPLY · 2 RETRY · 3 IDEMPOTENCY KEY · 4 SAME ANSWER

| # | VO | SCREEN |
|---|----|--------|
| 1 | You press Pay. The internet drops. The app just spins. Did it go through? Do you press again? | Cover. Spinner, "Pay $50", Wi-Fi cut. Red `?`. |
| 2 | This is one of the hardest problems in payments, and the reason is simple: a timeout doesn't mean it failed. | Text slam: `TIMEOUT ≠ FAILED` |
| 3 | Amina's request reached the server. The server charged her card. Then the reply got lost on the way back. | Request reaches SERVER: "CHARGED $50". Reply arrow snaps. Step 1. |
| 4 | Her phone never heard back. From its side, nothing happened. So it tries again, which is exactly what it should do. | "Retrying…". Step 2. `DEV TAG: retry with exponential backoff` |
| 5 | If the server treats that as a new payment, Amina pays a hundred dollars for a fifty dollar order. | Second request, "CHARGED $50" again, total "$100" in red. Red `?`. |
| 6 | So good apps do this: before sending anything, the app creates a random ID for this one payment and saves it. Every retry sends the same ID. Developers call it an idempotency key. Idempotent just means: doing it twice gives the same result as doing it once. | Label `Idempotency-Key: 8f3a2c…` stuck on the request. Step 3. `DEV TAG: client-generated UUID v4` |
| 7 | The server saves that key together with the result. When the key comes back, it doesn't charge again. It looks up the saved result and sends the exact same answer. | Server table: `8f3a2c → 200 OK, charge ch_123`. Retry hits the table, same reply. Step 4. |
| 8 | **But here's the trap most tutorials skip.** What if two retries arrive at the exact same millisecond? Both check, both see nothing saved, both charge. | Two arrows arrive together, both pass. Red `?`. |
| 9 | So the key is saved first, with a database rule that it must be unique. Only one request can claim it. The other one waits, then gets the same answer. And if someone reuses a key with a different amount, the server rejects it. | `UNIQUE(idempotency_key)` lock icon. One arrow passes, one waits. `DEV TAG: unique constraint · same key + different body → error` |
| 10 | Stripe, for example, works exactly like this, and keeps those keys for at least 24 hours. | Small card: `Stripe · Idempotency-Key header · ≥24h` |
| 11 | And no, greying out the Pay button isn't the fix. The danger is the lost reply, not the second tap. | Disabled button with red X. |
| 12 | **Verdict:** builders, every retry that touches money needs an idempotency key. Users, if the app spins, check your payment history before you tap again. Not every app gets this right. Have you ever been charged twice? Yes or no. | Summary panel. `DEVTRAPS #5` |

**Caption:** Pressed pay, app froze, pressed again… were you charged twice? 😬 The one word that saves you: idempotency. #devtraps
**Hashtags:** #systemdesign #backend #payments #softwareengineering #api #fintech #coding #systemdesigninterview
**Pinned comment:** Dev notes: generate the key client-side and persist it before the first attempt. Server: insert the key under a unique constraint before doing work, store the response, replay it on repeat, reject same key + different payload. Retry with exponential backoff and jitter. Stripe documents the Idempotency-Key header and prunes keys after 24h.

---

## EP 6: Your face unlocks it. A photo of your face doesn't.

**Cover:** WHY CAN'T A PHOTO UNLOCK YOUR PHONE?
**Steps panel:** 1 30,000 DOTS · 2 DEPTH MAP · 3 NEVER LEAVES THE PHONE · 4 THE CHEAP-PHONE TRAP

| # | VO | SCREEN |
|---|----|--------|
| 1 | Your phone unlocks when it sees your face. So why doesn't it unlock when someone holds up a photo of you? | Cover. Phone, face, photo with red X. Red `?`. |
| 2 | Because on phones like the iPhone, it isn't looking at your face. It's measuring it. | Amina facing her phone. |
| 3 | A tiny projector next to the camera shoots more than 30,000 invisible infrared dots onto your face. A light you can't see makes it work in the dark too. | Fan of dots onto a face outline. Step 1. `DEV TAG: TrueDepth · dot projector · flood illuminator` |
| 4 | An infrared camera reads how those dots bend over your nose, cheeks and eyes, and builds a 3D shape: a depth map. | Dots become a 3D mesh. Step 2. `DEV TAG: IR camera · depth map` |
| 5 | A photo is flat. Every dot lands on the same flat surface. No nose, no depth, no match. | Same dots on a flat rectangle, "FLAT", red X. |
| 6 | It also checks that your eyes are open and looking at the screen, so it won't open while you're asleep. | Open eyes ✓, closed eyes ✗. `DEV TAG: attention detection` |
| 7 | Your face is never saved as a picture. A neural network turns it into numbers, and those numbers stay inside a separate locked chip, the Secure Enclave. Apps never get them. Apple's servers never get them. Apps only get a yes or a no. | Mesh → numbers → CHIP with padlock. Cloud crossed out. An app receives only "✓". Step 3. `DEV TAG: Secure Enclave · on-device only` |
| 8 | Apple says the chance a random stranger unlocks it is about 1 in a million. Higher for identical twins and young children. | Big "1 : 1,000,000", small note "twins". |
| 9 | **But here's the trap.** Many phones don't have that dot projector. Their face unlock uses the normal selfie camera, which only sees a flat image. | Cheaper phone, just a camera. Step 4. Red `?`. |
| 10 | Android rates every unlock method in classes. Weak face unlock can open your home screen, but apps that ask for the strong level, like many banking apps, won't accept it. That's why your bank app sometimes asks for your fingerprint or PIN instead. | Three bars: `Class 3 STRONG` `Class 2 WEAK` `Class 1 CONVENIENCE`. Bank app accepts only Class 3. `DEV TAG: BiometricPrompt · BIOMETRIC_STRONG` |
| 11 | Some newer phones, like Google's Pixel 8, reached the strong level with only a camera and smarter AI. But many cheaper ones can still be fooled by a good photo or video. | Pixel badge "Class 3 ✓". Cheap phone unlocking for a photo, red warning. |
| 12 | **Verdict:** 3D face unlock measures you. Basic 2D face unlock just looks at you. If your phone has no dot projector, check its face unlock settings, and use a fingerprint or PIN for anything important. Does your phone have the dots? Yes or no. | Summary: 3D vs 2D. `DEVTRAPS #6` |

**Caption:** Why a photo can't unlock an iPhone… but might unlock your phone 📸 #devtraps
**Hashtags:** #faceid #cybersecurity #android #iphone #techexplained #softwareengineering #howitworks #privacy
**Pinned comment:** Dev notes: Face ID uses the TrueDepth system (30,000+ IR dots, IR camera, flood illuminator); the face template is processed on-device and protected by the Secure Enclave. Apple quotes ~1 in 1,000,000 false match for a single face. Android grades biometrics as Class 3 (Strong), Class 2 (Weak) and Class 1 (Convenience); apps asking for BIOMETRIC_STRONG need Class 3. Pixel 8 face unlock is Class 3.

---

## Still to decide before production

- **Voice:** your own recording, or AI voiceover (ElevenLabs).
- **Character name:** Amina is a placeholder.
- **Posting order (suggestion):** EP 5 (charged twice) first: the strongest "this happened to me" hook and the best fit for developer saves. Then EP 3, EP 4, EP 1, EP 6, EP 2.
