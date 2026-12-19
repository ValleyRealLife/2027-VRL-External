# Feature ideas

Features we've talked through but not built yet. Each entry records the idea, how we'd build it in Rock, and what still needs deciding, so the work can start from here later.

---

## Favorite messages

**Status:** tabled (2026-12-16). Not started.

### The idea

A logged-in person can mark a sermon (a message) as a favorite and later find all of them on a "Your favorite messages" page.

### How we'd build it

**Storage: Rock's Following.** Rock already lets a person follow any entity, and a message is a content channel item (channel 5). A favorite is one `Following` row (PersonAliasId, EntityTypeId for `Rock.Model.ContentChannelItem`, EntityId = the message). No new tables or attributes.

- Whether the current person has favorited a message: the `IsFollowed` Lava filter.
- The favorites list: this person's followings of content channel items in channel 5, newest first.

**Three pieces:**

1. **A Favorite button on the message page.** It goes in the control strip under the player on the series page (`Assets/Lava/SeriesDetail.lava`), beside Share, Sermon notes and Group questions. It's a heart that's filled when the message is saved, and toggles in place without a page reload.
2. **Saving a click: a small Lava Application endpoint.** One "toggle favorite" endpoint that adds or removes the Following for the logged-in person. It's the same pattern as the team prayer app (`Assets/Lava/TeamPrayer/`).
   - The other option is Rock's Followings REST API. It works, but its security would have to be opened to all logged-in users, which is a change to Rock's security settings. The endpoint avoids that and does only what we need.
3. **A "Your favorite messages" page.** It shows the saved messages as the site's message cards, each linking to its message page and each with a heart to remove it.
   - Logged out: a prompt to log in.
   - No favorites yet: "Tap the heart on any message to save it here."
   - Linked from My Account.

**Logged-out visitors.** Following needs a person, so favorites are for logged-in people only. Logged out, the heart reads "Log in to save favorites" and goes to the login page, which returns them to the message. Keeping favorites in the browser for logged-out people and moving them over at login is possible, but not planned.

### Rock setup (when we build it)

- An SQL check: the entity type Id of `Rock.Model.ContentChannelItem`.
- A Lava Application and its endpoint (the toggle), with security for logged-in people.
- The favorites page, its route, and an HTML block.

### Still to decide

- **What it's called:** "Favorite" with a heart, or "Save" with a bookmark ("Saved messages")?
- **Where the hearts go:** only the message page, or also on message cards in series lists and elsewhere?
- **Where the page lives:** under Sermons (for example `/sermons/favorites`), under My Account, or linked from both?

### Effort

Moderate, about the size of the team prayer app's first version. It's one button and its script, one endpoint, one page, and a few Rock steps.

---

## Search overlay (Spotlight style)

**Status:** idea (2026-12-18). Not started.

### The idea

The header's magnifier opens a search overlay over the current page instead of going to `/search`, like macOS Spotlight. A search box appears near the top of the screen over a dimmed page, results appear under it as you type, and Esc or a click outside closes it, leaving you where you were. On phones it's a full-screen sheet.

- **Shortcuts:** ⌘K (Ctrl+K on Windows) and `/` open it from anywhere on the site.
- **Keyboard:** the up and down arrows move through the results, and Enter opens the highlighted one.
- **No JavaScript, or a browser without `<dialog>`:** the magnifier stays a plain link to `/search`, as now.

### How we'd build it

Everything that searches stays as it is: the `search` endpoint in the Site Search Lava Application, `SiteSearchResults.lava` and its result groups. The question is how the overlay calls the endpoint. The endpoint's Cross-Site Forgery Protection only accepts calls carrying a Lava Application Content block's token, and that block is only on `/search` and `/whoops`.

1. **Recommended: the search page in a frame.** The overlay is a `<dialog>` holding an iframe of the search page in a bare form (the Blank layout, as the staff and group pop-ups use). It's the theme's frame pop-up pattern (theme.js "Frame pop-up", `is-framed`), so the Content block, its token and htmx all come along unchanged. One search page serves both. Results open in the main window, not the frame.
2. **A site-wide Content block.** A Lava Application Content block in a zone every page has, holding the overlay's markup. No frame, but every page then loads Rock's htmx (about 65 KB), and we'd need a zone that's on every layout.
3. **Turn forgery protection off on the endpoint** and call it with a plain fetch from theme.js. This is the simplest, and safe for a read-only search of public content, but it's the exception to the "endpoints keep forgery protection on" rule we chose on 2026-12-18.

### Rock setup (when we build it)

- For option 1: a page for the framed search (Blank layout, a Lava Application Content block with the Site Search application and `SiteSearch.lava`), with Allow Indexing off.

### Still to decide

- **Before typing:** an empty overlay, or a few quick links (service times, find a group, give, events)?
- **Recent searches:** remember the last few in the browser, or not?
- **Fewer results per group in the overlay** (3–4, with "See all results" going to `/search?q=`), or the same 8 as the page?
- **Shortcuts:** ⌘K, `/`, or both?

### Effort

Small to moderate with option 1: the dialog and its script, keyboard handling, a framed search page, and a few styles. Most of the work is in making the keyboard handling and focus feel right.
