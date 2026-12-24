# Quizdash iOS design

The app should feel like a game from the first screen: art first, one obvious action, and a clear step inward at every tap.

## Flow

1. **Home.** One screen, no tab bar. Your mascot sits top left, Challenges and Join top right. Quick match, category icons, then a shelf per category. Search and Quick match float in glass at the bottom, in thumb reach.
2. **Profile drawer.** Tap the mascot or swipe from the left edge. It holds your level, awards, challenges, saved topics, history, Customize and account.
3. **Topic.** The cover zooms open to fill the screen. Length, difficulty and Play sit at the bottom; warm-up cards and other details are below.
4. **Match.** Same topic color throughout: finding an opponent, versus, questions, result.

## Rules

- **Covers.** TV shows, movies and books are 2:3 posters. Everything else is a square tile with its 3D icon. `Quiz.format` decides. A poster crops landscape art around its focal point (`Focal`), and topics with only an icon get an illustrated poster. No studio posters or logos.
- **Glass is for controls.** Bars, buttons, option pickers and answers. Art and text sit directly on color, never glass on glass.
- **Home follows Light and Dark.** Topic pages and matches are always dark and colored by the topic (`Tone`), so white text stays readable.
- **One primary button per screen**, in the accent color.
- **Every touch answers** with motion, sound and a haptic through `FX`. Reduce Motion replaces movement with fades.
- Dynamic Type, 44-point targets, 4.5:1 text contrast, VoiceOver labels.

## References

- Vertical shelves: [Apple TV](https://mobbin.com/screens/3d790f44-b7b2-48dc-bee8-5fc73a6d5c91), [Netflix](https://mobbin.com/screens/fbdfff10-2fc8-43a4-9f2e-505722d1771e) (posters and square games together)
- Full-screen topic: [HBO Max](https://mobbin.com/screens/af95ae3e-1f3b-484b-acd0-7d67bf6a560f), [Apple Games](https://mobbin.com/screens/a7e66cbd-08c8-494f-b452-7e8964bb0c7a)
- Drawer: [Insight Timer](https://mobbin.com/screens/a2e848cf-ff49-4c55-bffb-b5b25072ebfb), [LinkedIn](https://mobbin.com/screens/30545e57-b441-4373-bf6e-0abf790ca407)
- Quick play and results: [Snapchat](https://mobbin.com/screens/c09187de-2ca1-4281-917c-c1bd33e2e679), [Duolingo](https://mobbin.com/screens/a5edfc91-474c-4ff6-b1b2-e418bfe5a383)
- QuizUp, from memory: score bars up both sides, and each player's face on the answer they picked
