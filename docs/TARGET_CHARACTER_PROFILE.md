# TARGET, the Seventh Signature

Creator Edition. The seventh fighter, made by hand like the original six: his own moves, voice, music, entrance, victory and ultimate. He is not made of Workshop parts, and none of his parts can be chosen there.

## Who he is

Intelligent, composed, inventive, sure of himself, and hard to read. Occasionally funny, never loud. He keeps one hand behind his back as if it held something that might spill.

When the bell was made, each of the six worlds signed the inside of it. There are six signatures in a ring, and a gap exactly the width of a name. He was asked to sign, and said he would think about it. They wrote him down as Target. He believes it was meant as a warning, and rather liked it.

**Phrase:** "Limits are merely unfinished possibilities."

## How he looks

Black body, thin gold outline, violet light. A half-mantle from one shoulder, lined with stars. A glowing core. Behind his head, a broken ring of six coloured arcs that fills as his energy does. One eye, always level, also when he wins. Emblem: the ring with its gap, and a needle through it.

## How he fights

| | Name | What it does |
|---|---|---|
| Special | Reality Resonance | Leaves a point in the air. For four seconds it answers his next three hits from the other side |
| Guard + special | Shortest Path | Removes the distance between two places, and whoever stands in it goes too. Runs to his point if there is one |
| Finisher | Harmonic Proof | Closes any string of three hits or more |
| Ultimate | The Seventh Convergence | The six worlds are brought into line. Six pillars ring in the order of the bell; the seventh stroke is his |

His energy is **Primordial Convergence**. It is not a seventh Current, but what the other six do when they agree. Six colours appear in his work, always in the order of the bell; none of the six's moves do.

Seven combos of his own, in the combo library. He plays by placing the point first and deciding later where it will matter.

**Balance:** health 117, about 48% of matches won against the six (1,200 matches, computer against computer).

**Unsigned** is the same man without his limits: Sandbox only, on the "Your fighters" table. His point never runs out, and Shortest Path costs nothing. He is kept out of Survival, Tournament and the record books.

## Where he is

- **Workshop, first card.** Showcase, test, and his record.
- **Showcase.** A short introduction (it plays by itself once, and can be skipped), then every ability on demand.
- **Select screen.** Open from the start, on the table with the six.
- **Survival and Tournament.** He can turn up as a rival. Not in the Story.
- **The Campaign, fight seven.** He is the last fight on every difficulty, in the Seventh Room, with his own theme. "Straight to Target" on the Campaign page skips the six.

## The last fight

He cannot be beaten, on any difficulty. Easy and Normal only feel kinder.

| | Health | Damage | Speed | Attacks he slips |
|---|---|---|---|---|
| Easy | x1.2 | x1 | x1 | 30% |
| Normal | x1.2 | x1.05 | x1.05 | 40% |
| Hard | x1.8 | x1 | x1.2 | 96%, except the ones he gives you |
| Expert | x2.2 | x1.15 | x1.3 | All, except the ones he gives you |

- **He reads you.** On Hard and Expert there is no reaction delay: he acts on the frame your attack begins.
- **He slips.** A blow that would have landed goes through an afterimage. He is a step back, or already behind you.
You get more health for this fight too: x1.2 on Easy and Normal, x1.4 on Hard and Expert. Rounds last up to 120 seconds.

- **He toys with you.** He stands there and lets you try, for four to eight seconds at a time. Sometimes his answer is only a tap or two, and it starts again.
- **He gives you some.** On Hard and Expert he lets one to four of your attacks land now and then.
- **Never below half.** On every difficulty his health stops at half. From there on nothing lands.
- **The clock is his.** If time runs out in this fight, the round is his, whatever the health bars say.
- **He holds nothing back.** Full energy at the start of a round, almost no cooldowns, Shortest Path for free, and an ultimate in most rounds.
- **He breaks out** of any combo at once, on the levels where one can start.

The advantages are in `src/game/edge.js` and his thinking is in `src/game/apex.js`. They travel with the match, so replays stay exact. As a playable fighter, and in every other mode, he is unchanged.
- **The Archives.** His entry opens when you meet him, and grows when you win as him, beat him, and finish the story.

## Sound

- **Voice:** a mix of three synthetic voices, settings in `tools/audio/voices.json`. 26 recordings, including exchanges with each of the six.
- **Theme:** "The Seventh Beat", in 7/4, 60 seconds, looping. Made only from oscillators (`tools/audio/convergence.py`).

## Everything said

| Id | Who | Line |
|---|---|---|
| s1 | Narrator | When the bell was made, each of the six worlds signed the inside of it. Six signatures, in a ring. |
| s2 | Narrator | I have looked at that ring for nine hundred years. There is a gap in it, exactly the width of a name. |
| s3 | Narrator | We told everybody it was a crack. |
| s4 | Target | It was not a crack. I was asked to sign, and I said I would think about it. |
| s5 | Target | They wrote me down as Target. I believe it was meant as a warning. I rather liked it. |
| s6 | Target | Limits are merely unfinished possibilities. Shall we? |
| target.pick1 | Target | Limits are merely unfinished possibilities. |
| target.pick2 | Target | Good. I was tired of being a rumour. |
| target.in1 | Target | Take your time. I did. |
| target.in2 | Target | Show me your best answer. I have a question for it. |
| target.ult1 | Target | Six notes. Listen for the seventh. |
| target.ult2 | Target | For one moment, everything agrees. |
| target.win1 | Target | You were very nearly right. Keep that. |
| target.win2 | Target | Limits are merely unfinished possibilities. |
| target+phantom.a | Target | You hum when you think nobody is listening. |
| target+phantom.b | Phantom | Somebody was. That's nearly the same as company. |
| target+titan.a | Titan | You fight with one hand behind your back. |
| target+titan.b | Target | It is holding something. I would hate to spill it. |
| target+shadow.a | Shadow | Six chairs at that table. I have counted them twice. |
| target+shadow.b | Target | I know. I was standing. It seemed rude to interrupt. |
| target+voltage.a | Voltage | My meter just says yes. What does yes even mean? |
| target+voltage.b | Target | It means you own a very good meter. |
| target+frost.a | Frost | Nine hundred years of records. You are not in them. |
| target+frost.b | Target | You left a very tidy gap. I was touched. |
| target+inferno.a | Inferno | Is it true you plan the whole fight before it starts? |
| target+inferno.b | Target | Only the parts you will enjoy. |

## In the code

`src/game/target.js` (moves, timing, tuning), `src/render/target.js` (look, effects, ultimate world, sounds), `src/story/script/target.js` (lines), `src/ui/showcase.js` (his page), `tests/target.mjs`.
