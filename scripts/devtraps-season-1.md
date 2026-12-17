# @im.devtraps: Season 1 scripts

Six explainers in the same format as the reference (saved in Mysocial as idea 3081, format only):
a big question as the hook, one person (Amina) carries the story, then "it works… but what if…" until the real answer, and a clear verdict at the end.

Each video runs about 60 to 80 seconds (around 170 to 210 spoken words).
Every scene has the **VO** (what is said) and the **SCREEN** (what the diagram shows). The SCREEN lines are the frames the video build follows: dark background, neon outlined boxes, a stick figure, numbered color-coded steps that light up one by one.

Language level: someone who never coded follows the story; a developer hears the real terms (hash, token, idempotency key) named once and explained in plain words.

---

## EP 1: The second blue tick

**Title card:** HOW DOES WHATSAPP KNOW YOU READ IT?
**Steps panel:** 1 SENT · 2 DELIVERED · 3 READ · 4 OFFLINE

| # | VO | SCREEN |
|---|----|--------|
| 1 | Your friend's phone was off all night. So how did WhatsApp know the exact moment they read your message? | Title card. Two phones, one dark. |
| 2 | Let's follow Amina. She sends "you up?" to Yusuf. | Stick figure Amina, phone, message bubble. |
| 3 | First, the message goes to WhatsApp's server. When the server has it, Amina gets one grey tick. That just means: we got it. | Bubble flies to SERVER box. Step 1 lights up. One grey tick. |
| 4 | But Yusuf's phone is off. So the server holds the message, like a post office holding a parcel. | Message sits in a queue inside the server. Yusuf's phone dark. |
| 5 | In the morning Yusuf turns his phone on. It checks in, picks up the message, and sends a tiny reply back: "I have it." That reply becomes the second grey tick. | Yusuf's phone lights up. Message moves to it. Small "ACK" arrow back to server, then to Amina. Step 2. Two grey ticks. |
| 6 | Then he opens the chat. His app sends one more tiny message: "seen." That's the blue. | "READ" arrow travels back. Step 3. Ticks turn blue. |
| 7 | So the ticks aren't magic. They're little receipts, sent by the other person's phone. | Three receipt icons stacked. |
| 8 | And here's the part most people miss. The messages are end-to-end encrypted, so the server can't read what you wrote. But it still passes those receipts along. It knows when, not what. | Lock icon on the bubble. Server sees an envelope with a padlock and a clock icon next to it. Step 4. |
| 9 | That's also why turning off read receipts works both ways. Your phone stops sending "seen"… and you stop seeing theirs. | Toggle switch flips. Blue ticks fade on both sides. |
| 10 | **Verdict:** one tick, the server has it. Two, their phone has it. Blue, they opened it. Did you know your phone was snitching on you? | Summary panel with all three. |

---

## EP 2: 5 GB, playing in one second

**Title card:** HOW DOES NETFLIX START IN 1 SECOND?
**Steps panel:** 1 CHUNKS · 2 QUALITY LADDER · 3 BUFFER · 4 NEAR YOU

| # | VO | SCREEN |
|---|----|--------|
| 1 | A full movie can be five gigabytes. On slow internet that's half an hour of downloading. So why does it start playing in about one second? | Title card. A big "5 GB" file, a loading bar crawling. |
| 2 | Amina presses play. What she thinks she's getting is one huge file. | Amina, TV, one giant file block. |
| 3 | What she actually gets is tiny pieces. Netflix has already cut the movie into chunks a few seconds long. Her app only needs the first few to start. | The giant block shatters into a row of small chunks. Step 1. |
| 4 | But her internet isn't great tonight. So which chunks does she get? | Wi-Fi icon with one bar. |
| 5 | Each chunk exists in several qualities, from blurry to 4K. The app starts with a lower quality chunk because it arrives fast, so the movie starts now. | A ladder: 480p, 720p, 1080p, 4K. First chunk picked at 480p. Step 2. |
| 6 | While she watches, the app keeps downloading the next pieces in the background. If the connection gets better, it quietly climbs to a sharper version. That's why it looks blurry for the first few seconds. | Chunks stack up in a "BUFFER" bar ahead of the playhead. Quality arrow climbs the ladder. Step 3. |
| 7 | But what if a million people press play on the same new show at the same time? | Crowd of figures, all pointing at one server. |
| 8 | Netflix doesn't send it from one place far away. It puts copies of popular shows on its own servers inside internet providers, close to where people live. Amina's movie might travel a few kilometres instead of across an ocean. | Map: far "NETFLIX" server greyed out, a near "BOX AT YOUR ISP" lights up. Step 4. |
| 9 | Developers call this adaptive streaming plus a CDN. Everyone else calls it: it just works. | Labels appear: "ADAPTIVE BITRATE" and "CDN". |
| 10 | **Verdict:** you never download the movie. You download the next ten seconds, from somewhere close, over and over. Next time it's blurry at the start, you'll know why. | Summary panel. |

---

## EP 3: Why "Forgot password" never tells you your password

**Title card:** WHY CAN'T THEY JUST EMAIL MY PASSWORD?
**Steps panel:** 1 HASH · 2 SALT · 3 RESET LINK · 4 RED FLAG

| # | VO | SCREEN |
|---|----|--------|
| 1 | You forgot your password. The app clearly knows who you are. So why won't it just tell you what it was? | Title card. Email inbox with "Reset your password". |
| 2 | Because a good app doesn't know your password either. | Amina at a login screen. Big question mark over the server. |
| 3 | When Amina signs up with "sunflower22", the app doesn't save it. It runs it through a one-way math blender called a hash and saves only the result. A long scramble of letters. | "sunflower22" goes into a BLENDER box, out comes "$2b$12$Xk9…". Step 1. |
| 4 | One way means you can turn a password into the scramble, but you can't turn the scramble back into the password. | Arrow forward works. Arrow backward has a red X. |
| 5 | When she logs in, the app blends what she typed and checks if the two scrambles match. It never needs the real password. | Two scrambles side by side, a green check. |
| 6 | But what if a million people use "123456"? Their scrambles would all look the same. One cracked, all cracked. | Many users, identical scrambles, one turns red and they all turn red. |
| 7 | So the app adds a random extra bit to each password first, called a salt. Same password, totally different scramble for every person. | Salt shaker adds a random tag. Identical passwords now give different scrambles. Step 2. |
| 8 | So when you forget it, there's nothing to send. Instead the app makes a random one-time link, good for a few minutes, used once. You prove it's you by owning the email, and you pick a new password. | Email with a link, a timer "15 min", a "1×" badge. Step 3. |
| 9 | **Verdict:** if a site ever emails you your actual password, that's a red flag. It means they stored it in a way that can be read. If they get hacked, so do you. Change it, and don't reuse it anywhere. | Email showing "Your password is: sunflower22" with a flashing red warning. Step 4. |

---

## EP 4: Approved in 2 seconds, in another country

**Title card:** HOW DOES YOUR CARD GET APPROVED IN 2 SECONDS?
**Steps panel:** 1 SHOP'S BANK · 2 CARD NETWORK · 3 YOUR BANK · 4 MONEY LATER

| # | VO | SCREEN |
|---|----|--------|
| 1 | Amina is on holiday in another country. She taps her card for a coffee, and in two seconds it says approved. Her bank is thousands of kilometres away. Who said yes? | Title card. Amina, card, payment terminal, a distant bank icon. |
| 2 | Let's slow those two seconds down. | Clock with "2.0s" ticking backwards. |
| 3 | The terminal sends the payment to the café's bank. | Arrow: TERMINAL → CAFÉ'S BANK. Step 1. |
| 4 | The café's bank doesn't know Amina. But it can see the logo on her card, Visa or Mastercard, so it passes the request to that card network. | Arrow → CARD NETWORK box. Step 2. |
| 5 | The network is like a giant switchboard. It reads the card number and routes the question to Amina's bank: can this person pay 4 euros? | Switchboard lines, one lights up toward YOUR BANK. |
| 6 | Her bank checks a few things very fast. Is there enough money? Is the card real? And does this look like her? | YOUR BANK with three checkboxes: balance, real card, fraud score. Step 3. |
| 7 | Is the card real? The chip on her card creates a fresh one-time code for every payment. Copy the card number and you still can't make that code. | Chip icon generating a code "A7F3", then a new one "9K2B". |
| 8 | Does it look like her? A coffee abroad, right after she bought a plane ticket, makes sense. A TV in a third country an hour later doesn't. That's why banks sometimes block your card when you travel. | Fraud meter: green for coffee, red for TV. |
| 9 | Yes travels all the way back. Two seconds, three companies, one answer. | Green "APPROVED" travels back along every arrow. |
| 10 | And the funny part: no money has actually moved yet. That was only permission. The real money moves later, often in a day or two, and that's why your app says "pending". | Coins sit still; a calendar flips forward and then they move. Step 4. |
| 11 | **Verdict:** approved means your bank said "I promise she can pay." Paid comes later. | Summary panel. |

---

## EP 5: The internet cut out. Were you charged twice?

**Title card:** WHY DON'T YOU GET CHARGED TWICE?
**Steps panel:** 1 LOST REPLY · 2 RETRY · 3 IDEMPOTENCY KEY · 4 SAME ANSWER

| # | VO | SCREEN |
|---|----|--------|
| 1 | You press Pay. The internet cuts out. The app just spins. Did it go through? Do you press again? | Title card. Phone with a spinner, "Pay 50$" button, Wi-Fi icon cut. |
| 2 | This is one of the hardest problems in payments, and almost nobody thinks about it. | Amina staring at the spinner. |
| 3 | Here's the trap. Amina's payment reached the server. The server charged her. Then, on the way back, the reply got lost. | Request arrow reaches SERVER, "CHARGED 50$". Reply arrow breaks halfway. Step 1. |
| 4 | Her phone never heard back. From her side, it looks like nothing happened. So the app tries again. | Phone shows "Retrying…". Step 2. |
| 5 | If the server treats that as a brand new payment, she pays 100 dollars for a 50 dollar order. | Second request, server "CHARGED 50$" again, total "100$" in red. |
| 6 | So how do good apps stop this? Before sending anything, the app gives this payment a unique ID. A random label, like a receipt number. Developers call it an idempotency key. | Label "pay_8f3a…" stuck to the payment. Step 3. |
| 7 | The server writes that label down with the result. When the same label shows up again, it doesn't charge. It looks it up and says: I already did this one, here's the same answer. | Server notebook: "pay_8f3a… → done". Retry arrives, server points at the notebook, replies "already paid". Step 4. |
| 8 | Press it once, press it five times, lose signal ten times. One label, one charge. | Five retries, all with the same label, one coin. |
| 9 | And no, greying out the button isn't enough. The problem is the lost reply, not the second tap. | Disabled button with a small red X: "not the fix". |
| 10 | **Verdict:** if you build anything that takes money, every retry needs to be safe to repeat. And if you're a user and the app spins, wait and check your history before you tap again. Not every app gets this right. | Summary panel. |

---

## EP 6: Your face unlocks it. A photo of your face doesn't.

**Title card:** WHY CAN'T A PHOTO UNLOCK YOUR PHONE?
**Steps panel:** 1 30,000 DOTS · 2 DEPTH MAP · 3 STAYS ON PHONE · 4 THE TRAP

| # | VO | SCREEN |
|---|----|--------|
| 1 | Your phone opens when it sees your face. So why doesn't it open when someone holds up a photo of you? | Title card. Phone, a face, a printed photo with a red X. |
| 2 | Because the phone isn't just looking at your face. It's measuring it. | Amina facing her phone. |
| 3 | On phones like the iPhone, a tiny projector shoots around thirty thousand invisible infrared dots onto your face. | Fan of dots spraying from the top of the phone onto a face outline. Step 1. |
| 4 | An infrared camera sees how those dots bend over your nose, your cheeks, your eyes. From that it builds a 3D shape: a depth map. | Dots turn into a 3D mesh of a face. Step 2. |
| 5 | A photo is flat. Every dot lands on the same flat surface. No nose, no depth, no match. | Same dots on a flat rectangle. "FLAT" label. Red X. |
| 6 | It also checks that your eyes are open and looking at the screen, so it won't open while you sleep. | Eyes open icon with a green check, closed eyes with a red X. |
| 7 | Your face isn't saved as a picture. It's turned into numbers, and those numbers stay locked in a special chip on your phone. They're never sent to the internet. | Mesh becomes numbers, numbers go into a CHIP with a lock. Cloud icon crossed out. Step 3. |
| 8 | **But here's the trap.** Many cheaper phones don't have that dot projector. Their face unlock uses the normal front camera, which only sees a flat picture. | Cheaper phone, no dots, just a camera. Step 4. |
| 9 | Some of those can be fooled by a good photo or a video. That's why many banking apps won't let you log in with that kind of face unlock. | Photo held up, phone unlocks, red warning. |
| 10 | **Verdict:** 3D face unlock measures you. 2D face unlock just looks at you. If your phone doesn't have the dots, use a PIN or your fingerprint for anything important. | Summary panel: 3D vs 2D. |

---

## Open choices before production

- **Voice:** your own recording (most personal, best for trust) or an AI voiceover.
- **Character name:** Amina is a placeholder. Swap it for any name.
- **Ending line / CTA:** each video ends on its verdict; a follow line ("Follow for more traps") can be added.
