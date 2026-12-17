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
