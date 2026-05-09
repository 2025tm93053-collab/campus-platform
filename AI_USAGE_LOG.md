# 🤖 AI Usage Log & Reflection Report
## CampusHub — Campus Event & Club Management Platform
### SE ZG503 Full Stack Application Development

---

## 1. AI Tool Used

**Tool:** Claude (Anthropic) — claude.ai  
**Approach:** Option A — Built with AI assistance, with manual review, debugging, and integration

---

## 2. Prompt Log

Below are representative prompts used during development, along with what was generated vs. manually written.

---

### Phase 1: Architecture & Setup

**Prompt:**
> "Design a scalable folder structure for a Node.js + Express REST API following MVC pattern for a campus event management app with JWT auth, MongoDB, and role-based access control."

**AI Output:** Suggested `controllers/`, `routes/`, `models/`, `middleware/`, `config/`, `validators/` structure with explanation of each layer's responsibility.

**Manual Work:** Adapted structure, added `services/` and `utils/` directories, chose specific library versions.

---

**Prompt:**
> "Write a Mongoose User schema with fields for name, email, hashed password, role (student/clubAdmin/superAdmin), joinedClubs, registeredEvents. Include a pre-save hook to hash passwords with bcryptjs and a method to compare passwords."

**AI Output:** Complete `User.js` model with schema, pre-save hook, and `matchPassword` method.

**Manual Work:** Added `department`, `year`, `bio`, `avatar`, `isActive` fields. Adjusted validation rules for the specific business logic.

---

### Phase 2: Backend API Development

**Prompt:**
> "Write an Express controller for club management with: get all clubs (with search/category filter + pagination), get single club, create club (with duplicate name check), update club (owner or superAdmin only), delete club, and a toggle-join endpoint that adds/removes the user from members array and updates the user's joinedClubs."

**AI Output:** Complete `clubController.js` with all six functions.

**Manual Work:** Debugged the `$addToSet` vs `$push` issue for MongoDB arrays. Added the `approvalStatus !== 'approved'` guard on join. Tested edge cases with Postman.

---

**Prompt:**
> "Write JWT middleware for Express that extracts a Bearer token from Authorization header, verifies it, fetches the user from MongoDB, and attaches it to req.user. Also write an authorize(...roles) higher-order function for role-based access."

**AI Output:** `auth.js` middleware with `protect` and `authorize` functions.

**Manual Work:** Added `isActive` check to prevent deactivated users from authenticating.

---

**Prompt:**
> "Write a centralized Express error handler middleware that handles: Mongoose CastError (bad ObjectId), duplicate key error (code 11000), Mongoose ValidationError, and JWT errors (JsonWebTokenError, TokenExpiredError)."

**AI Output:** `errorHandler.js` with all four cases.

**Manual Work:** Added field name extraction from `err.keyValue` for better duplicate error messages.

---

**Prompt:**
> "Write Swagger JSDoc annotations for Express auth routes: POST /register and POST /login, following OpenAPI 3.0 format with request body schema and response descriptions."

**AI Output:** Swagger comment blocks for both routes.

**Manual Work:** Added the `security: []` override for public routes (JWT was globally applied). Fixed the `components/securitySchemes` reference path.

---

### Phase 3: Frontend Development

**Prompt:**
> "Create a React AuthContext using Context API with: login, register, logout functions using Axios, JWT token persisted to localStorage, auto-fetch profile on page load, and loading state."

**AI Output:** Complete `AuthContext.jsx` with all functions.

**Manual Work:** Added `updateUser` helper for profile edits without re-fetching. Debugged stale closure issue where `token` state wasn't reflected in Axios headers on first render.

---

**Prompt:**
> "Write a DashboardLayout component in React with: a fixed sidebar with NavLink navigation (active state styling), role-based menu items (show admin links only for superAdmin), user info at the bottom with logout, and a mobile hamburger menu with overlay."

**AI Output:** `DashboardLayout.jsx` with sidebar, nav items, and mobile overlay.

**Manual Work:** Fixed the `NavLink` active class function — AI used a static string instead of the callback `({ isActive }) => ...` syntax. Added the `end` prop to Dashboard link to prevent it matching all sub-routes.

---

**Prompt:**
> "Build a Tailwind CSS landing page for a campus platform called CampusHub with: sticky glassmorphism nav, hero section with gradient headline, stats bar, 4-feature card grid, CTA section, footer. Dark theme with indigo/purple palette."

**AI Output:** `LandingPage.jsx` with full layout.

**Manual Work:** Replaced AI-used `bg-indigo-*` classes with custom `bg-primary-*` tokens from `tailwind.config.js`. Added the background radial gradient via inline CSS.

---

**Prompt:**
> "Write a React admin dashboard page that fetches analytics from GET /api/admin/analytics and displays: 4 stat cards, a Recharts BarChart of monthly user registrations, two Recharts PieCharts (users by role, clubs by status), and recent users/clubs tables."

**AI Output:** `AdminDashboard.jsx` with all chart components.

**Manual Work:** Fixed Recharts `ResponsiveContainer` height issue (needed explicit pixel height, not percentage). Added the 6-month rolling window logic for bar chart data since AI assumed a fixed month list.

---

### Phase 4: Debugging AI Output

| Issue | Root Cause | Fix Applied |
|---|---|---|
| `NavLink` active class always applied | AI used string instead of callback | Changed to `({ isActive }) => isActive ? 'active-class' : 'default-class'` |
| JWT not sent on first load | Axios instance created before token set | Added request interceptor to always read from `localStorage` |
| Club join toggling incorrectly | `$push` allows duplicates | Changed to `$addToSet` in MongoDB update |
| Recharts chart not rendering | `height="100%"` inside flex container | Set explicit `height={220}` on `ResponsiveContainer` |
| Swagger docs missing public routes | Global `security` applied | Added `security: []` override on public route annotations |
| Pagination `pages` NaN | Division by zero when total=0 | Added `Math.ceil(total / limit) || 1` guard |

---

## 3. Manual vs AI-Generated Comparison

| Component | AI Generated | Manually Written |
|---|---|---|
| Mongoose models (base) | ✅ Yes | Extended with extra fields |
| JWT middleware | ✅ Yes | Added isActive check |
| Error handler | ✅ Yes | Improved duplicate key message |
| Controllers (logic) | ✅ ~70% | Auth guards, edge cases manual |
| Swagger annotations | ✅ ~80% | Fixed security overrides |
| React pages (structure) | ✅ ~60% | State logic, hooks manual |
| Tailwind styling | ✅ ~50% | Custom tokens, dark theme manual |
| AuthContext | ✅ ~75% | updateUser, stale closure fix manual |
| tailwind.config.js | ❌ No | Fully manual |
| index.css (custom classes) | ❌ No | Fully manual |
| Route guards | ❌ No | Fully manual |
| Git commit messages | ✅ Suggested | Applied with modifications |

---

## 4. Reflection

### Did AI help or hinder understanding?

AI significantly accelerated boilerplate-heavy work — scaffolding models, writing repetitive CRUD controllers, and generating Swagger documentation that would have been tedious to write by hand. For 70–80% of the backend, AI output was usable with minor modifications.

However, AI output sometimes created a false sense of completeness. The code often *looked* correct but had subtle bugs (wrong MongoDB operators, incorrect Recharts API usage, missing security edge cases). This required careful manual review and testing of every generated file — which paradoxically improved understanding because it forced close reading of the code.

### What issues did you encounter integrating AI output?

The most common issues were:
1. **Library version mismatches** — AI suggested syntax from older versions of React Router (v5 style `<Switch>` instead of v6 `<Routes>`).
2. **Missing context** — AI didn't know the custom Tailwind tokens (`primary-*`, `surface-*`) so generated code used standard Tailwind colors that needed replacement.
3. **Overly generic error handling** — AI error handlers were generic; domain-specific messages (e.g. "Email already registered" vs generic "Duplicate key") required manual tuning.
4. **State management gaps** — AI-generated components often didn't handle loading, error, and empty states, which are critical for UX quality.

### What did you learn from debugging AI-generated code?

- Reading AI code forces you to understand *why* each line exists, not just copy-paste.
- MongoDB operators (`$addToSet` vs `$push`, `$pull` vs `$pullAll`) require domain knowledge AI lacks for correctness.
- React's rendering model (closures, stale state) is an area where AI commonly produces subtle bugs.
- Swagger/OpenAPI requires precise structure; AI suggestions were a great starting template but needed manual correction for the security scheme references.

### Overall assessment

AI tools are best used as a **first draft generator and rubber duck debugger**, not as a final code source. The workflow of: (1) prompt → (2) review → (3) test → (4) fix → (5) commit produced better results and deeper understanding than either coding entirely from scratch or blindly trusting AI output.

---

## 5. Prompting Strategies That Worked Well

- **Be specific about constraints:** "Use async/await, not .then()" and "follow MVC pattern" produced much cleaner output.
- **Provide the data model upfront:** Pasting the Mongoose schema before asking for the controller avoided mismatched field names.
- **Ask for one module at a time:** Large "build everything" prompts produced bloated, inconsistent code.
- **Ask for explanations:** "Explain why you used $addToSet instead of $push" deepened understanding of generated code.
- **Iterative refinement:** "Now add pagination to this controller" worked better than asking for everything upfront.
