---
title: "One quote mark broke my page"
technique: Cross-site scripting (XSS)
picture: quote
lesson: 'Whether text is safe depends on where it ends up.'
summary: "I had protected my marketplace against people posting code. Then a perfectly normal title slipped through the gap."
tested_on: "My own project, CampusSwap"
tools: "JavaScript, browser developer tools"
code: "https://github.com/Pavan-Cybersecurity-business/Cloud-IT-final-project/blob/main/frontend/js/helpers.js"
date: 2026-12-25 11:00
---

CampusSwap is a student marketplace I built for a web development module. Anyone can post an item, so every title on the page is text that a stranger typed. That's where cross-site scripting begins.

## How the attack works

If a page puts a stranger's text straight into its HTML, the browser can't tell that text from the page's own code. Someone can then post "text" that every other visitor's browser runs. Such code can read what the visitor sees, or act in their name.

## What I had done about it

All user text went through one function before it reached the page:

```js
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
}
```

It turns `<` into `&lt;`, so a posted `<script>` tag shows up as harmless text. I thought that covered it.

## What broke it

No attack was needed, just an ordinary title: `Textbook - "like new"`.

I also use the title as the image description, inside quote marks. My function left quote marks alone, so the browser received this:

```html
<img src="x.png" alt="Textbook - "like new"">
```

The first quote mark in the title ends the description early. The browser then reads `like` and `new""` as extra attributes of the image. In this case the result is only untidy. But anyone who can add attributes can add one that runs code, without typing a single `<`.

This came up in the last check before I handed the project in.

## The fix

Escape the quote marks as well:

```js
return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
```

The same title now arrives in one piece:

```html
<img src="x.png" alt="Textbook - &quot;like new&quot;">
```

This version runs in the live CampusSwap.

## What I learned

- Whether text is safe depends on where it ends up. Safe between two tags isn't safe inside an attribute.
- Test with everyday text, not only with attack strings.
- It's better not to build HTML out of strings at all. Setting the text with `textContent` and the description with `setAttribute` leaves nothing to escape. A content security policy adds a second layer.
