# Privacy

Vocal Teleprompter keeps everything on your computer. It has no accounts, no analytics and
no telemetry, and it sends nothing about you anywhere.

- **Your voice.** The microphone is open only while the prompter is listening. Speech is
  recognized on your computer by [Vosk](https://alphacephei.com/vosk/); no audio and no
  text leave it. Classic mode does not use the microphone at all.
- **What is behind the window.** To color each letter so it reads well, the app looks at
  the part of the screen behind it. Those pictures stay in memory, on your computer, and are
  never saved or sent.
- **Your scripts and settings** are saved on your computer only.
- **AI assistants.** The AI connector talks only to assistants on the same computer (Claude
  Desktop, Claude Code, Cursor, VS Code). What you ask them and what they send is handled by
  them, under their own privacy policies.

The app connects to the internet only to:

- download a speech model from `alphacephei.com` the first time you use a language;
- check GitHub (`github.com/FaureGalliard/vocal-teleprompter`) for updates, on start (turn
  off *Check for updates automatically* in the settings to stop it) and when you ask.

Neither request carries anything about you beyond what any download does (your IP address).

Questions: [open an issue](https://github.com/FaureGalliard/vocal-teleprompter/issues).
