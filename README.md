# Novum test version

For QA only. **Do not copy these files to novum123.com.**

Play it here: https://tehmasip.github.io/novum-webgl-test/

## What is different from the live game

- **Practice login.** Type any name and start. The live server only accepts novum123.com, so a small practice server inside the page answers instead. Your practice account stays in your own browser.
- **Testers only.** Worlds and voice are real, but separate from the live game. You meet other testers, never real players.
- **Made-up content.** Friends, messages, companies, jobs and adverts are examples.
- **Memory display.** The bar at the bottom shows game memory and speed. The game stops at 2048 MB.

## New in version 8: please check

- **Other players' movement.** Players near you should move smoothly, and so should players far away. Report anyone who jumps, slides or stops in the wrong place, and roughly how far away they were.
- **Bigger groups.** Please test with 10, then 20, then 30 people in one world for at least 30 minutes each. Write down the lowest speed and highest memory shown in the bar, and the computer or phone used.
- **Look and sound.** Lighting files and the menu and dance music are smaller now. They should look and sound the same as before.
- **Blog board.** Its screen should no longer hang in the sky when you look back from the sea.
- **Download.** The game is about 12 MB smaller than version 7. Note how long the first load takes.

Everyone must reload the page first. Version 7 and version 8 players cannot meet.

## Since version 7: please keep checking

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
