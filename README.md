# Super Mole Bash! 🐹💥

An adorable, kindergarten-level two-button arcade game designed specifically for the **8BitDo Retro Mechanical Keyboard** and its giant external **Super Buttons**.

## 🎮 Game Modes
1. **Classic Mole Bash**: Speed-up Whack-a-Mole rounds (30 seconds) designed for toddler coordination and reaction timing.
2. **Sound & Animal Match**: Plays an animal sound (Moo, Quack, Bark, etc.) or displays an emoji, and the child must select the correct side to match it. Excellent for educational early learning.

---

## 🛠️ How to Connect & Map Your 8BitDo Super Buttons
To use your giant red external Super Buttons with this game, you must map them to keys on your computer.

### Method A: Fast Key Mapping (Recommended & Easiest)
You don't need any software to do this!
1. Press the **Fast Key Mapping button** (the small key/joystick icon on the top-left dial panel of the keyboard). The indicator light will turn on.
2. Press the **`A`** key on your keyboard.
3. Press the **Left Super Button**. The light will turn off. (The Left button is now bound to `A`).
4. Repeat the process: Press the Fast Key Mapping button, press the **`B`** key, and press the **Right Super Button**. (The Right button is now bound to `B`).
5. Open the game and start smashing!

### Method B: In-Game Button Calibration
If your Super Buttons are mapped to different keys (e.g., F13/F14 or spacebar), you can configure them directly in the game:
1. From the main menu, click **Configure Buttons**.
2. Click the **Left Side Button** button (the indicator will flash `"Press Key..."`).
3. Press your physical Left Super Button.
4. Click the **Right Side Button** button.
5. Press your physical Right Super Button.
6. The key codes are automatically saved to your browser's local storage so you never have to configure them again!

---

## 🔊 Interactive Audio features
*   **Web Audio API Sound Engine**: Custom synthesized sound effects (squeaks, pop sounds, boings, fanfares) generated entirely via code—no external audio files required.
*   **Web Speech Narration**: Vocal narration prompts ("Left!", "Right!", "Can you find the Cow?") helping young learners who cannot read yet. Can be toggled on/off with the 🗣️ button.

---

## 📂 Project Structure
*   `index.html`: Holds the game layouts, screens, and custom inline SVG moles.
*   `style.css`: Playful design tokens, bubble fonts, neon highlights, and bouncy CSS animations.
*   `app.js`: Web Audio API synths, Web Speech synthesis routing, keyboard event handlers, and calibration memory.

---

## 🚀 TrueNAS SCALE Deployment Instructions
The game can be deployed directly to your WordPress static directories:
1. Stage the files under `/test/` in your volume.
2. Execute your copy script or copy commands to mirror the folder structure inside `/words/` or a new directory like `/mole/`.
