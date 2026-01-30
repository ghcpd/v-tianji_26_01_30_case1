# Community Discussion Posts

## Discussion 1: State Management Approaches and Source of Truth

**Status:** Open for Discussion  
**Labels:** architecture, state-management, discussion

---

Hi everyone 👋

As our contributor community grows, I've noticed recurring questions about how to manage state when adding new features. I think it's a good time to open a discussion about our current state management patterns and hear your thoughts on where we might want to go.

### Current Landscape

Right now, our app uses three different state management approaches depending on the feature:

- **Component-local state** (`useState`/`useEffect`): Posts and comments in Dashboard, single post in PostDetail
- **React Context** (`UserContext`): Current user with loading/error state
- **Module-level store** (`tasksStore`): Tasks with a custom subscribe pattern

UserPanel is particularly interesting because it combines two patterns: it consumes UserContext for "load user 1" while maintaining its own local state for "load all users."

### Why This Matters Now

We're at a stage where new features are being proposed regularly, and contributors have asked questions like:

- "Should I add my new feature's state to a Context, create a new store like tasksStore, or keep it local?"
- "Is there a reason posts aren't shared between Dashboard and PostDetail?"
- "Why is user data handled differently in different places?"

These are fair questions, and I don't think we have a clear answer documented anywhere.

### Different Perspectives I've Heard

**On keeping the current flexibility:**
- Local state works well for component-scoped data that doesn't need to be shared (posts and comments for one screen)
- Context is appropriate for small amounts of shared identity data (current user)
- The lightweight store pattern fits frequently-updated UI state (tasks) without prop drilling
- Not every feature needs the same solution; over-centralizing state can hurt performance and simplicity
- The current approach is pragmatic and doesn't over-engineer for problems we don't have yet

**On concerns about consistency:**
- The triplication makes the codebase harder to reason about, especially for new contributors
- As the app grows, inconsistent patterns increase the risk of bugs and make refactoring more difficult
- Testing and debugging are complicated because data flow differs by feature
- There's no clear guideline for choosing between approaches when adding a new feature
- Having user state in two places (Context for one user, local state for user list) feels particularly unclear

### Open Questions

I'd love to hear your input on:

1. **Do you think the current flexibility is valuable, or does the inconsistency create more confusion than it solves?** Are there patterns from other projects that have worked well for you?

2. **If we were to document guidelines, what would they look like?** Should we have a decision tree (e.g., "shared state = Context, local state = useState, frequently updated = store") or is that too prescriptive?

3. **Is standardization worth the refactoring cost?** If we were to align on one or two primary patterns, would that justify touching existing working code?

4. **How do you think about state scope?** When is data "shared enough" to warrant Context or a store versus staying local?

5. **What's your experience level with state management?** I want to make sure we're creating guidelines that work for contributors at all experience levels, not just those familiar with complex state architectures.

### What This Discussion Is Not

I want to be clear: this is **not** about picking a "winner" or mandating that everyone rewrite their code to use Redux/Zustand/MobX/etc. It's about understanding whether our current patterns serve us well as we grow, and if not, what incremental improvements might help.

I'm personally open to a range of outcomes—from "document what we have" to "align on one primary approach"—and I think the right answer depends on what our contributors find most productive.

Looking forward to hearing your thoughts, experiences, and concerns!

---

## Discussion 2: API Layer Patterns and Return Conventions

**Status:** Open for Discussion  
**Labels:** architecture, api, consistency, discussion

---

Hi all,

I've been reviewing some recent pull requests that add new API endpoints, and I noticed that contributors are unsure which patterns to follow when adding data-fetching code. This seems like a good time to discuss our API layer conventions.

### What We Have Today

Our three API modules currently have different conventions:

**posts.ts:**
- Uses `async/await`
- Returns `Promise<{ data: Post[] }>` for lists, `Promise<Post>` for single items
- Throws `Error` instances with messages
- Base URL constant: `BASE`

**users.ts:**
- Uses promise chains (`.then()`)
- `fetchUser` returns `Promise<User[]>` and normalizes to an array
- `loadUsers` returns raw `Promise<Response>`, so callers must chain `.then(res => res.json())`
- Throws plain objects `{ message, code }` instead of `Error` instances
- Base URL constant: `BASE`

**comments.ts:**
- Exposes a namespace object: `commentsApi.byPostId(postId)`
- Returns `Promise<Comment[]>` directly
- Rejects with `Promise.reject(new Error(String(r.status)))`
- Base URL constant: `API_ROOT`

### Impact on Consumers

This inconsistency shows up in how components handle responses:

```tsx
// Dashboard
getPosts().then(result => setPosts(result.data))  // wrapped shape
commentsApi.byPostId(id).then(setComments)        // raw array

// UserPanel  
loadUsers().then(res => res.json()).then(setUsersList)  // manual JSON parsing
```

Error handling is also different everywhere:
```tsx
.catch((e) => setError(e?.message ?? 'Failed'))           // posts
.catch((err) => setError(err?.message ?? err?.code))      // users
```

### Why This Conversation Matters

Right now:
- **New contributors must learn three patterns** instead of one
- **There's no single place to add cross-cutting concerns** like auth headers, retries, or logging
- **Errors have no shared shape**, making centralized error handling difficult
- **Testing requires different mocks** for each module

As we add more API endpoints, this will compound.

### Perspectives I've Encountered

**On keeping module-specific conventions:**
- Each module can choose the shape that's most convenient for its use case
- The wrapped `{ data }` shape for posts allows future metadata without breaking changes
- Full standardization would be a large refactor with unclear benefit
- Small, feature-scoped consistency is "good enough" for the current size of the app

**On unifying the API layer:**
- Consistent naming (all `get*` or all `fetch*`) would reduce cognitive load
- A single return convention (always `{ data }` or always raw payload) would simplify consumers
- Shared error handling (always throw `Error`, or use a Result type) would enable better error boundaries
- We could introduce a thin client (`api.get(path)`) that handles JSON and errors in one place
- Even if we keep feature modules, aligning signatures would help a lot

### Questions for Discussion

I'd value your input on:

1. **Do you find the current variety of patterns helpful or confusing?** Does having module-specific conventions make the code easier or harder to work with?

2. **What should "consistency" look like?** Should we align on naming, return shapes, error types, all of the above, or something else?

3. **How much refactoring is justified?** If we decide to standardize, should we rewrite existing modules or only apply conventions to new code?

4. **Should we introduce a shared API client?** Something like a thin `fetch` wrapper that handles JSON, errors, and base URL, or is that over-engineering?

5. **What API patterns have you seen work well?** If you've worked on projects with clean, consistent API layers, what did they do that we could learn from?

6. **Are there quick wins we could implement first?** For example, maybe standardizing error handling is more valuable than changing return shapes?

### Scope of This Discussion

I'm not proposing we adopt a heavy client library or rewrite everything overnight. I'm interested in understanding whether the current state is causing real friction, and if so, what lightweight improvements would give us the most benefit.

The goal is to make it easier for contributors to add new endpoints without guessing which pattern to follow, and to give us a foundation for adding shared concerns like authentication or caching down the road.

Curious to hear what you all think!

---

## Discussion 3: Component Responsibilities and Data Fetching

**Status:** Open for Discussion  
**Labels:** architecture, components, patterns, discussion

---

Hey everyone,

I've been thinking about how we structure components in this project, particularly around data fetching and state management. As we add more features, I'm curious whether our current approach is serving us well or if we should think about some conventions.

### How Components Work Today

Right now, we have a few different patterns:

**Dashboard:**
- Fetches posts, manages post selection, fetches comments for selected post
- Owns all loading/error state for both resources
- Renders post list, selected post's comments, and all loading/error UI
- Everything in one component (~65 lines)

**UserPanel:**
- Consumes `UserContext` for "Load user 1" flow
- Directly calls `loadUsers()` with its own local state (`usersList`, `listError`) for "Load all users"
- One component handling two separate user-related flows with different patterns

**PostDetail:**
- Fetches a single post by route param
- Manages its own loading and error state
- Fetches independently even though Dashboard might have already loaded the same post

**TaskList:**
- Subscribes to external `tasksStore` and keeps local snapshot in state
- Also maintains local input value for new tasks
- Mixes "global" task updates with "local" form state

### Questions This Raises

When I look at this, I see some interesting architectural questions:

- Is Dashboard a "page" component that's expected to fetch data, or is it mixing too many concerns?
- Should UserPanel own both the single-user display and the user-list logic, or should those be separate?
- When should a component fetch its own data versus receiving it via props?
- How do we balance testability with simplicity?

### What I've Heard from Contributors

**In favor of the current approach:**
- Colocating fetching and UI (like in Dashboard and UserPanel) keeps the code easy to follow
- Everything for "posts and comments on the dashboard" lives in one place—no jumping between files
- Splitting into many small components or hooks would add indirection without clear benefit for a small app
- The container/presentational pattern can be over-engineering for simple features
- For now, the current structure is sufficient and shipping features is more important than perfect architecture

**Concerns about boundaries:**
- Components like Dashboard are hard to test because they couple network calls, state, and rendering
- Changing how data loads (e.g., moving to a hook) requires touching the same component that handles layout
- UserPanel's dual role (Context + manual fetch) suggests unclear ownership of "user" data
- There's no shared pattern for "this component fetches" vs. "this component only renders"
- Reusing UI (like just the post list or just the user display) would require copying logic
- As the app grows, components could become large and hard to maintain

### Open Questions

I don't have strong opinions here yet, and I'd like to hear from you:

1. **Do you find the current component structure easy to work with?** When you look at Dashboard or UserPanel, is it clear what's happening, or does it feel like too much in one place?

2. **Should we establish conventions about data fetching?** For example:
   - "Page components fetch, child components receive props"
   - "Use hooks for fetching so components stay presentational"
   - "It depends on the feature"

3. **How much refactoring is worthwhile?** Would it be valuable to extract fetching logic from Dashboard, split UserPanel's two flows, or introduce hooks—or would that be premature?

4. **What about testability?** Is the current structure hard to test in practice, or is it manageable?

5. **What patterns have worked for you in other projects?** Are there lightweight conventions we could adopt that wouldn't require a big rewrite?

6. **How do you balance simplicity and scalability?** At what point does a component become "too large" or "doing too much"?

### What I'm Not Looking For

I want to be upfront: I'm **not** suggesting we need to enforce strict container/presentational separation everywhere, or that we need to refactor working code without good reason. I'm also not proposing we adopt a specific framework or pattern.

I'm more interested in understanding whether the current structure is causing problems, and if so, what incremental improvements would help. Maybe the answer is "document what we have," or maybe it's "establish a light convention for new code." I'm open to both.

Would love to hear your experiences—especially from folks who've joined recently and had to learn the codebase, and from folks who've worked on larger React projects and have seen what works at scale.

Thanks for engaging with these discussions!

---

## Note for Maintainers

These discussion posts are intentionally open-ended and non-prescriptive. The goal is to gather community input and understand diverse perspectives before making any architectural decisions. Encourage contributors to share:

- Their experience with the current codebase
- Patterns they've seen work well in other projects
- Trade-offs they've encountered when making similar decisions
- Concerns about proposed changes
- Ideas for incremental improvements

Remember: we're optimizing for collaborative decision-making, not top-down mandates.
