---
title: "Hiding a link does not lock the page"
technique: Broken access control
picture: lock
lesson: 'The menu is there for convenience. The decision belongs on the server.'
summary: "Visitors couldn't see the link to the dashboard. They could still open it by typing the address."
tested_on: "My own project, CampusSwap"
tools: "JavaScript, Python, Flask"
code: "https://github.com/Pavan-Cybersecurity-business/Cloud-IT-final-project/blob/main/backend/listings-service/app.py"
date: 2026-12-25 10:00
---

CampusSwap has three roles. Visitors look around, members post items, and moderators deal with reported listings. In my first version, the menu showed each role only the links it was meant to use. It looked right, but it protected nothing.

## How the attack works

You type the address yourself. If a page is only hidden, anyone who knows or guesses its address can open it. This is called forced browsing. It's a form of broken access control, which is number one on the [OWASP Top 10](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/), a well-known list of risks for web applications.

## What went wrong

Visitors had no "My listings" link. But opening `dashboard.html` directly still showed them the dashboard. The page for posting an item did send visitors away. I had simply forgotten to do the same here.

## First fix: send them away

```js
if ($('#my-listings').length && getCurrentUser().role === 'Visitor') {
    window.location.href = 'login.html';
}
```

This helps honest visitors who end up in the wrong place. It isn't a lock, because the code runs in the visitor's own browser, and they can switch it off.

## Real fix: let the server decide

In the cloud version, the data sits behind a server, and the server checks the role on every request:

```python
@app.route("/moderation-queue", methods=["GET"])
@require_role("Moderator")
def moderation_queue():
```

Here is the same request, sent by three different people:

| Who asks | What the server answers |
|---|---|
| Someone who isn't logged in | `401` Log in first |
| A member | `403` Not allowed |
| A moderator | `200` Here is the list |

## What's still open

The login itself is only a demo. You type a name and pick a role, with no password. So the server checks the role correctly, but anyone can claim to be a moderator. A real login is what this project needs next.

## What I learned

- The menu is there for convenience. The decision belongs on the server.
- Write down who may do what, then open every page as every role.
- One forgotten page is enough.
