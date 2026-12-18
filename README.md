# webring

To install dependencies:

```bash
bun install
```

To build:

```bash
bun run build
```

To dev:

```bash
bun run dev
```

How to add to webring: 

1. edit src/members.json 
2. pull request to the repo
3. kaneel approves or not 
4. add a little thing to your site

```html
<lightcones-webring>
  <a href="https://lightcones.mynameiskaneel.com">lightcones webring</a>
</lightcones-webring>
<script src="https://lightcones.mynameiskaneel.com/webring.js"></script>
```

It should display as soon the directory is updated on my server, just be
patient, refresh, voila.

You want a nice rounded border? I'm giving you border:

```html
<lightcones-webring withBorder>
  <a href="https://lightcones.mynameiskaneel.com">lightcones webring</a>
</lightcones-webring>
<script src="https://lightcones.mynameiskaneel.com/webring.js"></script>
```

## theming

You'll probably want to get some of your own styling in there, so far this
allows you to target `lightcones-webring{}` in your css and change these four 
variables: 

```css
lightcones-webring {
  --logo-filter: grayscale(100%);
  --font-size: 1.2rem;
  --anchor-color: red;
  --anchor-hover-color: orange;
  // if you added withBorder to the component, you can control the border color
  --border-color: rebeccapurple;
}
```

