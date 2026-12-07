# A5
## Authors
Name: Wendy Le

Email: wle7@uci.edu

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics
1. What framework(s) did you use?

Ionic and Angular (standalone components and signals), with Capacitor plugins for storage, motion, and haptics.

2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.

You need Node.js (version 22.22.3+, 24.15+, or 26+) and an internet connection, since recipes come from a live API. No API key is needed.

Starting from the main project folder:

```
cd shakebox
npm install
npm start
```

Then open http://localhost:4200 in Chrome. (`ionic serve` also works if you have the Ionic CLI; it opens http://localhost:8100.)

The demo video is in the main project folder. On a computer, click the box to get a recipe.

3. How long, in hours, did it take you to complete this assignment?

Around 50 hours

4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.

- TheMealDB API documentation: https://themealdb.com/documentation
- Capacitor Motion documentation: https://capacitorjs.com/docs/apis/motion
- Fonts from Google Fonts: https://fonts.google.com (Klee One and Nunito)
- IN4MATX 133 lecture slides

5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?

None. I worked on this assignment by myself.

## Requirements
### Overall
6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

11/10
- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 3/3 Advanced feature
- 2/2 Use of design/ accessibility principle (1 base + 1 bonus)
- 1/2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling
7. In a couple of sentences, describe what styling you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.

I styled the app like a watercolor dessert menu. The font is Klee One, a handwritten style, for titles and buttons, with Nunito for easy-to-read body text. The color scheme is cream, caramel, azuki red, and matcha green, with a roasted-brown dark mode. For other CSS properties, I used a gingham background made of CSS gradients, uneven rounded corners, thin brown borders, and soft shadows on the cards, buttons, and chips. I also restyled Ionic's tab bar, toggle, alerts, and toasts.

### Part 2: Basic features
In a couple of sentences each, describe your app's ...

8. re-usable components.

I made three re-used components. `page-header` is the title at the top of all three pages. `recipe-card` shows the recipe you get on the Shake page and every recipe on the Saved page. `chip-group` is the set of selectable buttons used for cravings on the Shake page and for shake sensitivity and color theme on the Settings page.

9. pages.

There are three pages, linked by the tab bar. Shake is where you pick a craving and open the box to get a recipe. Saved lists the recipes you kept. Settings lets you change the shake sensitivity, vibration, and color theme, or reset your data.

10. interactive feature(s).

You choose a craving, such as Chocolate or Fruity, and open the box to get a random matching dessert. You can save or remove recipes, search your saved recipes by name or ingredient, and switch between light and dark mode. Removing a recipe from the Saved page asks for confirmation first.

### Part 3: Advanced feature
11. What advanced feature did your app implement? In about a paragraph, describe the feature, making sure to justify how it meaningfully impacts the user experience.

My advanced feature is fetching data from a public API, TheMealDB, which provides real dessert recipes with photos, ingredients, and steps. The app makes three kinds of requests with different parameters: `search.php?s=` searches by keyword, `filter.php?c=Dessert` lists all desserts, and `lookup.php?i=` gets a full recipe by its ID. Picking a craving sends several keyword searches at the same time (Chocolate searches "chocolate," "brownie," and "cocoa"), combines the results, removes duplicates, and keeps only desserts. The app also remembers results so it doesn't repeat requests, avoids showing the same recipe twice until you've seen them all, and shows an error message if the connection fails. This matters because the whole point of the app is the surprise: it helps people who can't decide what to bake, and a live API gives them far more variety than a list I typed myself. As an extra, saved recipes and settings are stored as JSON with Capacitor Preferences, so they are still there after a refresh.

### Part 4: Design & accessibility
12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both WHY that principle mattered to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.

I focused on two principles.

Accessible site features: Shaking a phone is fun, but it would shut out people with limited hand mobility, people using a screen reader, or anyone on a laptop. It mattered to prioritize accessibility because the main action of my app is a physical gesture. Everything you can do by shaking, you can also do by tapping, clicking, or pressing Enter on the box, and the Settings page has a gentler shake option. For screen reader users, who can't see the box open, a hidden live region announces when the box is shaking, the name of the recipe, and how many ingredients it has. The chips also tell screen readers which option is selected. The box animation turns off for people who have reduced motion set on their device, and keyboard users get a clear focus outline.

Responsive site design: People might browse desserts on a laptop, then cook from a phone in the kitchen, so the app needs to work well on both. On a narrow screen, it uses one column with the tabs at the bottom, where they are easy to reach with a thumb. At 900 pixels and wider, the tabs move to the top, the box stays on the left while the cravings and recipe appear on the right, saved recipes sit side by side, and the settings become two columns. You can see this by resizing the browser window.