# My website

This is the source of https://pavan-cybersecurity-business.github.io. GitHub turns these files into the site by itself. After a change, give it up to ten minutes.

## Add a write-up

1. Copy `_drafts/next-writeup.md` into `_posts` and rename it, for example `2027-01-10-first-box.md`.
2. Fill in the lines at the top, then write.
3. Commit.

It then shows up by itself in the revolving stories on the start page, in the list of write-ups, and in the banner on my GitHub profile. The start page and the banner show the four newest.

The line `picture:` chooses the big picture behind the title: `rack`, `quote`, `lock`, `shop`, `tasks`, `keyboard` or `cards`. For your own photo, put it in `assets/writeups` and write its path, for example `picture: /assets/writeups/my-lab.jpg`. The banner can't show your own photos, so it uses the keyboard picture there.

Two things to know when you write about attacks:

- If a title or summary contains double quote marks, wrap it in single ones: `title: 'The "harmless" link'`
- If your text contains `{{` or `{%`, put `{% raw %}` before it and `{% endraw %}` after it. Otherwise GitHub tries to run it and the site stops updating.

For a picture inside the text, put the file in `assets/writeups` and add this line where you want it:

    ![What the picture shows]({{ '/assets/writeups/name.png' | relative_url }})

## Add the conference vlog and photos

The big video spot is on the conference page. At the top of `conference.html`, write one of these after `video:`

- the name of a file you put in `assets/conference`, for example `vlog.mp4`
- a YouTube link
- `soon`, to show "The vlog is on its way"

GitHub takes files up to 25 MB when you upload in the browser, so use YouTube for longer videos.

For photos and more vlogs:

1. Put the pictures in `assets/conference`. Under 1 MB each keeps the page fast.
2. List them at the top of `conference.html`. There is an example for each kind.

The first photo also becomes the picture on the conference tile of the start page.

## Change something else

| What | Where |
|---|---|
| Email, LinkedIn, the line under my name | `_config.yml` |
| Projects | `_data/projects.yml` |
| OnlineStalker: the cards, the idea, where it stands | `_data/onlinestalker.yml` |
| Timeline | `_data/timeline.yml` |
| Skills, certificates, languages | `_data/skills.yml` |
| Texts in the tiles | `index.html` |
| Legal notice (switched off) | `legal.md` |
| Colours | the first lines of `assets/css/site.css` |

To swap one of the 3D pictures for a photo, save the photo under the same name in `assets/pictures`. Wide photos work best, about 1760 by 990 pixels and under 500 KB. The timeline picture has one stand per step, and the OnlineStalker picture has one spot per card, so adding a step or a card needs a new picture.

The 3D pictures were made for this site and are not photos of real places.

Font: [Anek Latin](https://github.com/EkType/Anek), SIL Open Font License.
