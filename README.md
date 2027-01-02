# Novum test version

For QA only. **Do not copy these files to novum123.com.**

Play it here: https://tehmasip.github.io/novum-webgl-test/

## What is different from the live game

- **Practice login.** Type any name and start. The live server only accepts novum123.com, so a small practice server inside the page answers instead. Your practice account stays in your own browser.
- **Testers only.** Worlds and voice are real, but separate from the live game. You meet other testers, never real players.
- **Made-up content.** Friends, messages, companies, jobs and adverts are examples.
- **Memory display.** The bar at the bottom shows game memory and speed. The game stops at 2048 MB.

## New in version 12: please check

Everything can now be done with the keyboard. The key for each button is shown on it, and you no longer need Esc.

- **Meeting people.** Look at another tester and press **E**. Their card opens: **1** call, **2** connect, **3** message, **4** resume. **G** calls at once. In a call, **V** answers, **X** declines or hangs up, and **K** switches the microphone.
- **Keys for windows.** **T** chat, **C** messages, **P** profile, **M** map, **L** players, **R** rewards, **O** settings, **H** guides, **N** next step, **X** leave, **Tab** mouse pointer. **X** also closes games, booths, adverts and talks. Report any key that does nothing or does two things at once.
- **Sounds.** Windows, buttons, picking things up, success, failure, messages and calls have sounds now. Tell us if any is annoying, too loud or missing.
- **Guidance.** A small card shows the next thing worth doing. Play with a new practice account and tell us where you did not know what to do.
- **Text and windows.** Nothing should overlap, and no text should stay after you leave, close or finish something. Please try different window sizes.
- **Chat bubbles.** Short, long and several messages, near and far.
- **Meeting rooms.** Book a room, then let another tester try the same one, ask to come in, and give it back.
- **Scavenger hunt.** Countdown, time and leaderboard look new. Only people who play should see them.
- **Game cameras.** Trivia, dance, volleyball, surf, swimming and diving. Report jumps and anything that blocks the view.
- **Trivia.** Everybody in a world should be able to play, no matter who came first. New keys: **1** and **2** choose the mode, **Enter** starts and goes on, **A** to **D** answer, **X** leaves.
- **Shadows, plants, street lights.** Feet should touch the ground, plants should not float, and the light should lie on the ground.
- **Walls and traps.** Try to walk through booths and to get stuck. If you are stuck, **B** brings you back to the path. Send a screenshot of the place.

Reload the page once to get version 12. Players of version 11 and older cannot meet players of version 12.

Known: a friend request answers "That did not work", because the practice server has no friend requests. Level and XP are example values.

## New in version 11: please keep checking

- **Talking to an NPC.** Walk up to one and press E. It should turn to you, look at you, use its hands and speak a made-up island language while the text appears. One click shows the whole text. Try NPCs who stand, sit and lie down. Report anyone who looks away, stands inside you or is hidden by the camera.
- **The voices.** Please listen with sound on. Tell us whether they are pleasant, too loud, too quiet or annoying after a while.
- **Island life.** NPCs now surf, play tag and volleyball, read, drink, sunbathe, walk around and dance at night. One island day is 20 minutes, so look around at different times. Report anyone who floats, gets stuck, jumps or walks through things or other NPCs.
- **Reactions.** Start a dance battle or a volleyball match. A few NPCs (8 at most) should come to watch and cheer, then go back.
- **The same for everyone.** Stand next to another tester and check that you both see the same NPCs doing the same things.
- **Private calls.** Voice joining was repaired. Please make a few calls and check that both sides hear each other.

## New in version 10: please keep checking

- **Old menu bar after a reconnect.** When the internet came back, an old bar (My Network, Messaging, Style, Settings, Available coins) showed behind the real top bar. This is fixed. Turn Wi-Fi off for about 30 seconds in the world, turn it on again, and check that only the real bar is at the top.

## New in version 9: please keep checking

- **New look.** The world is now a calm, low-poly tropical beach with a tech feel. Report anything that floats, flickers, is missing or is too dark or too bright. Say if it was day or night.
- **Characters.** Characters, clothes and character selection should be the same as in version 8. Try several outfits, and ask another tester whether they see the right one.
- **Loading in parts.** The first download is now about 45 MB. The Personal Space and the world load in the background, so on slow internet you may see "Downloading the world..." with a percentage. It should always finish. Note how long it takes, and try a second visit: it should be much faster.
- **Speed.** It should be smoother than version 8. Keep laptops plugged in: on battery the speed can halve.
- **Bigger groups.** Please test with 10, then 20, then 30 people in one world for at least 30 minutes each. Write down the lowest speed and highest memory shown in the bar, and the computer or phone used.
- **Everything else.** Please go through all features again, because the whole world was redrawn: chat, calls, booths, desk, games, swimming and diving.

Known: the sea floor looks a little darker and browner than before.

## Since versions 7 and 8: please keep checking

- **Other players' movement.** Players should move smoothly, near and far. Report anyone who jumps, slides or stops in the wrong place, and roughly how far away they were.
- **Server choice.** On the computer in your Personal Space, pick US, Europe or Asia. Testers must pick the same server to meet.
- **Picture quality.** Settings now has Automatic, Low, Medium and High. Automatic starts on Low or Medium in a browser; High is only used if you pick it. Please load the world a few times on High and report any crash or black screen. Note your graphics card or phone model.
- **Crowds.** Far-away players lose detail, and only the nearest are drawn. Everyone stays on the map and in the player list.
- **Scenery.** Small things far away are no longer drawn. Report anything that visibly pops in or out.
- **Unstable internet.** Turn Wi-Fi off for 10, 30 and 80 seconds in the world. You should see "Reconnecting..." and return to the same world, close to where you were. Also try the "Go to Personal Space" button.
- **Games on a weak connection.** Play volleyball, dance and surf with two people, then turn one player's Wi-Fi off for about 8 seconds. Volleyball should say "Weak connection. The match is paused" and continue with the same score. Your own surf run and song should not freeze.
- **Browsers.** Safari on a Mac needs testing most, then Chrome and Edge on Windows.

## What cannot be tested here

- Real login, sign-up and email codes
- Real friends, messages, companies, job applications and coins
- Screen sharing in meeting rooms

## Reporting a problem

Write down what you did, what you expected and what happened. Add a screenshot that includes the memory display.
If the game shows a crash message, press **Copy details** and paste that text into your report.

To start over with a new practice account, open the browser console (F12) and run `novumTest.reset()`.
