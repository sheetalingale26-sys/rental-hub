# RENTAL HUB --- Frontend Product Requirements Document (PRD)

**Product:** Rental Hub\
**Document:** Frontend PRD and phased Antigravity implementation plan\
**Frontend stack:** React.js + Vite\
**Styling:** Tailwind CSS with custom components\
**Icons:** Lucide\
**Target market:** India\
**Currency:** Indian Rupees (₹)

------------------------------------------------------------------------

## 1. Product vision

Rental Hub is a fashion rental marketplace where customers can discover
and rent outfits from both individual clothing owners and professional
rental shops.

The experience must feel like a carefully art-directed fashion-tech
product, not a generic ecommerce template. The marketplace should be
visual-first, editorial, modern, responsive and easy to use.

The frontend must support three main experiences:

1.  **Customer experience** --- discover outfits, explore sellers,
    request or book rentals, manage bookings and returns.
2.  **Seller experience** --- manage a public seller storefront and
    private seller dashboard.
3.  **Admin experience** --- a separate, protected admin login and
    dashboard for platform management and seller verification.

The public marketplace combines individual sellers and rental shops by
default. Customers can filter by seller type when they want.

## 2. Important product rules

These are fixed requirements. Do not change them while implementing the
frontend.

-   A customer can become a seller using the **same account**. Do not
    create a separate seller login.
-   One user account can have both an **Individual Seller** profile and
    a **Rental Shop** profile.
-   The customer dashboard must remain available after seller
    activation. Seller access is added to the same account.
-   A user can switch between their customer experience and their seller
    dashboard.
-   Individual Seller and Rental Shop storefronts are public pages.
    Their dashboards are private management areas.
-   Changes made in a seller dashboard must update the corresponding
    public storefront.
-   Admin access is separate and protected. Do not show admin
    registration or an admin role-selection option on public signup
    pages.
-   Admin login should be available through a non-promoted/hidden route,
    not as a public role choice.
-   The marketplace should show both seller types together by default.
-   Nearby sellers should be prioritised by default, with an option to
    explore other cities.
-   Display all prices in Indian Rupees (₹), never dollars.
-   Dress images should be uploadable from the user's device/gallery.
    Use the project's image-storage integration when available; do not
    pretend a local preview is permanently uploaded.
-   Build functional flows, not decorative buttons. Where backend
    functionality is not yet connected, use clearly structured mock data
    and simulated states that can later be replaced by API calls.
-   Keep dashboards simple, clear and practical. Do not overload them
    with unnecessary charts or complicated widgets.
-   Do not invent real payment success, refunds, verification approval
    or booking confirmation. Clearly represent demo/simulated states
    until the backend integration exists.

## 3. Visual direction and design principles

### Overall aesthetic

Create a premium, editorial fashion marketplace inspired by the supplied
Pinterest references and the described Instagram-style seller profile
experience.

The visual direction should include:

-   Fashion-editorial layouts and strong photography.
-   Warm off-white and restrained green accents as the starting design
    direction; keep the palette consistent and easy to refine.
-   Sophisticated typography with a clear hierarchy.
-   Large, expressive image areas and carefully composed product
    imagery.
-   Spacious layouts, clean alignment and intentional negative space.
-   Subtle transitions and motion that support the fashion content.
-   Responsive desktop, tablet and mobile layouts.

### Avoid

-   Generic AI-generated ecommerce templates.
-   Repeating the same rounded card layout across every section.
-   Excessive gradients, shadows, glassmorphism or oversized rounded
    corners.
-   Generic hero sections with random stock imagery.
-   Crowded dashboards and unnecessary charts.
-   Fake interactions, dead buttons and links that go nowhere.
-   Dollar currency or US-centric assumptions.

### Motion and imagery

The seller storefronts should feel alive. Use restrained animation for
image reveals, editorial transitions, hover interactions, product
previews and scrolling sections. The individual seller's clothing/posts
presentation should have a sense of motion, based on the supplied visual
references. Keep animation smooth and avoid effects that make the site
difficult to use.

Use available project assets or suitable image placeholders during
development. Keep image handling easy to replace with real Cloudinary
uploads. Do not block implementation waiting for more reference uploads.

------------------------------------------------------------------------

# 4. Main frontend areas

## 4.1 Public website and landing page

Create a public landing page that immediately communicates that Rental
Hub is a clothing rental marketplace.

Required sections:

-   Navigation with logo, marketplace links, location selector and
    account access.
-   Editorial hero section with strong fashion imagery and a clear
    discovery action.
-   Search entry point for outfits, categories, occasions or sellers.
-   Featured dresses and curated collections.
-   Individual seller and rental shop discovery.
-   Nearby sellers / popular in the selected city.
-   How Rental Hub works.
-   Trust and safety / verification explanation.
-   Featured seller storefront previews.
-   Footer with About, Help, Contact, policies and social links.

The landing page must be image-led and feel like a fashion brand rather
than a basic directory.

## 4.2 Marketplace discovery

Customers must be able to:

-   Browse dresses from individual sellers and rental shops together.
-   Search by dress name, category, occasion or seller.
-   Filter by seller type: All, Individual Seller, Rental Shop.
-   Filter by category, size, colour, price range, availability and
    location where data is available.
-   Sort by relevance, price and newest.
-   View product images, rental price, deposit information where
    available, seller name/type, location and availability summary.
-   Open a dress detail page.
-   Open the public seller storefront.
-   Save/favourite dresses (when signed in).
-   See useful empty, loading and error states.

Do not imply that a dress is available for a selected date until
availability has been checked.

## 4.3 Location and nearby discovery

Location is a core marketplace feature, not a decorative label.

Required frontend experience:

-   Ask for browser location permission with a clear explanation.
-   If permission is granted, show nearby sellers and dresses first.
-   If permission is denied or unavailable, allow manual city/area
    selection.
-   Provide a location selector that allows customers to explore other
    cities.
-   Show seller city/locality and distance when location data is
    available.
-   Provide map and list views.
-   Map pins should open seller or listing summaries.
-   Make it clear when a customer is browsing a different city.
-   Do not expose a seller's precise private address publicly unless the
    seller has chosen to publish it.
-   Delivery eligibility and seller proximity are separate concepts; do
    not promise delivery merely because a seller is nearby.

Integrate Google Maps when the project API configuration is available.
Keep a graceful list-based fallback if the map cannot load.

## 4.4 Dress details page

Each dress detail page should include:

-   Large image gallery with primary image and thumbnails.
-   Dress title, category, description, size, colour, condition and
    brand where available.
-   Seller name, seller type, location and link to storefront.
-   Rental price and rental duration options.
-   Fixed rental packages and flexible date selection where supported.
-   Security deposit shown separately from rental price.
-   Availability/date selection.
-   Delivery and shop-pickup options supported by the seller.
-   Rental rules, cancellation/return information and condition notes.
-   Reviews where available.
-   Favourite action.
-   Clear booking/request action.

Show a transparent price breakdown before checkout: rental amount,
security deposit, delivery fee if applicable, discount if applicable,
and total payable.

## 4.5 Authentication and account experience

Required pages:

-   Sign up.
-   Login.
-   Forgot password.
-   Reset password.
-   Account/profile basics.
-   Protected customer pages.

Registration should create a customer account. Do not ask users to
choose between customer, individual seller and rental shop as mutually
exclusive account types.

After login:

-   Customer dashboard remains the default customer area.
-   Provide an option such as **Become a Seller** or **Seller Studio**.
-   Allow the user to activate an Individual Seller profile, a Rental
    Shop profile, or both.
-   Do not require a second account or login.
-   Allow switching between customer and seller workspaces.
-   Keep account navigation clear and consistent.

Use the backend authentication API when available. Until then, any demo
authentication must be clearly isolated and replaceable; do not hardcode
real credentials.

## 4.6 Individual Seller public storefront

This is one of the most important visual experiences in Rental Hub.

Combine an Instagram-inspired profile with a premium fashion-editorial
storefront inspired by the supplied Pinterest references.

Required elements:

-   Profile avatar.
-   Seller display name and username/slug.
-   Bio and location.
-   Verification state/badge where appropriate.
-   Ratings and reviews.
-   Follower count or follow action if the follow feature is
    implemented.
-   Story-style highlights.
-   Posts grid with fashion images.
-   Available dress listings.
-   Collections or curated edits.
-   Contact / seller information where appropriate.
-   Clear dress detail and rental actions.

Visual treatment:

-   Large editorial hero photograph featuring a model or outfit.
-   Strong typography and intentional image composition.
-   Floating or layered dress/product previews where appropriate.
-   Fashion imagery and clothing content should feel dynamic and
    visually engaging.
-   Smooth image transitions and subtle motion.
-   Do not simply reproduce a standard Instagram profile. It should feel
    like a fashion storefront with social-profile elements.

## 4.7 Rental Shop public storefront

The rental shop storefront should feel like a premium fashion lookbook.

Required elements:

-   Shop identity, logo/profile image and cover/hero imagery.
-   Shop name, location, verification state, ratings and reviews.
-   Large collection/editorial hero sections.
-   Category collections.
-   Dress/product previews.
-   Available sizes and colours where relevant.
-   Collection browsing.
-   Shop delivery and pickup information.
-   Clear dress detail and booking actions.

Use full-width fashion imagery, model/outfit photography, editorial
typography and subtle transitions. Do not reuse the individual seller
profile layout unchanged.

## 4.8 Customer dashboard

Keep the customer dashboard straightforward and useful.

Required areas:

-   Overview.
-   Upcoming bookings.
-   Booking history.
-   Booking details and status.
-   Pending booking requests.
-   Payment status and receipts.
-   Security deposit/refund status.
-   Return information.
-   Favourites/saved dresses.
-   Profile and saved addresses.
-   Notifications.

A customer who activates a seller profile must still retain these
customer features.

## 4.9 Individual Seller dashboard

Create a private dashboard for an individual seller.

Required areas:

-   Overview.
-   Edit seller profile/storefront.
-   Upload and manage dress listings.
-   Upload multiple dress images from device/gallery.
-   Set dress details, rental prices and security deposit.
-   Create fixed rental packages and enable flexible dates where
    supported.
-   Manage availability with automatic booking blocks and manual date
    blocks.
-   View booking requests.
-   Approve/reject booking requests.
-   Manage confirmed rentals, pickup/delivery and returns.
-   Manage posts, highlights and collections.
-   View reviews and seller responses.
-   Manage supported delivery/pickup options.
-   Verification status and document submission.

An unverified seller may prepare their profile and listings, but must
see that bookings cannot be accepted until verification is approved.

## 4.10 Rental Shop dashboard

Create a private dashboard for rental shops.

Required areas:

-   Overview.
-   Edit shop profile and public storefront.
-   Manage dress listings.
-   Manage size/colour variants.
-   Manage stock quantities per variant.
-   Upload and organise product images.
-   Set rental prices, packages and security deposits.
-   Manage availability and inventory.
-   View and manage instant bookings.
-   Manage collections and promotional content.
-   Manage delivery and shop pickup settings.
-   Track dispatch, pickup and returns.
-   View reviews and shop performance.
-   Verification status and document submission.

Keep the shop dashboard operational and clear. Do not make it look like
the public lookbook.

## 4.11 Admin login and admin dashboard

Admin is a separate protected experience.

Requirements:

-   Dedicated admin login route, not a public registration option.
-   Do not expose admin role selection on customer signup.
-   Protect all admin routes.
-   Admin dashboard overview.
-   Seller verification queue.
-   Review submitted documents.
-   Approve or reject seller verification with a reason.
-   Request resubmission.
-   View/manage users and seller profiles.
-   Moderate listings and seller content.
-   Monitor bookings and payment states.
-   Review reports/disputes when those modules exist.
-   Provide useful search, filters, status labels and detail views.

Do not create fake admin privileges in frontend-only code. Admin
authorization must ultimately be enforced by the backend. Frontend route
guards are only a user-interface layer.

## 4.12 Booking and checkout experience

Frontend must represent the confirmed booking rules:

**Individual Seller** 1. Customer selects dates and rental options. 2.
Customer submits a booking request. 3. Seller approves or rejects. 4. If
approved, customer proceeds to payment. 5. Booking is confirmed only
after backend payment verification.

**Rental Shop** 1. Customer selects a dress variant and dates. 2. System
checks available inventory. 3. Customer proceeds to checkout if
available. 4. Backend verifies payment. 5. Booking is confirmed only
after successful verification.

Checkout should show:

-   Dress and seller details.
-   Rental dates and duration.
-   Rental amount.
-   Security deposit separately.
-   Delivery fee where applicable.
-   Discounts where applicable.
-   Total payable.
-   Cancellation/return policy summary.
-   Selected delivery or pickup method.

Support booking status pages, payment-pending states, failure states and
retry actions. For a frontend demonstration, use simulated payment
states only and label them as demo behaviour. Do not claim real payment
processing or refunds.

## 4.13 Delivery, pickup and returns

-   Show only fulfillment methods enabled by the seller.
-   Doorstep delivery: collect/select delivery address and display
    delivery fee.
-   Shop pickup: show shop location, pickup instructions and selected
    time where supported.
-   Show booking verification code/OTP in the appropriate authenticated
    booking view.
-   Show dispatch, delivered, picked-up, return-pickup and returned
    statuses.
-   Provide return instructions and condition/inspection status.
-   Show late fee or deposit deduction only when supplied by backend
    data; never invent charges.

## 4.14 Shared UI states and accessibility

Every major page should handle:

-   Loading.
-   Empty state.
-   Error state.
-   Success state.
-   Disabled/unavailable state.
-   Mobile navigation.
-   Form validation and helpful error messages.

Use semantic HTML, keyboard-accessible controls, visible focus states,
sufficient contrast and responsive layouts.

------------------------------------------------------------------------

# 5. Navigation and route expectations

Use a clear route structure. Exact paths can be adjusted to fit the
existing project, but preserve the separation of public and protected
areas.

Suggested public routes:

-   `/` --- Landing page
-   `/marketplace` --- Browse dresses
-   `/dress/:id` --- Dress details
-   `/seller/:slug` --- Individual seller storefront
-   `/shop/:slug` --- Rental shop storefront
-   `/login`
-   `/register`
-   `/forgot-password`
-   `/reset-password`
-   `/about`
-   `/help`
-   `/contact`

Suggested customer routes:

-   `/account`
-   `/account/bookings`
-   `/account/bookings/:id`
-   `/account/favourites`
-   `/account/profile`
-   `/account/addresses`

Suggested seller routes:

-   `/seller-studio`
-   `/seller-studio/individual`
-   `/seller-studio/shop`
-   `/seller-studio/listings`
-   `/seller-studio/bookings`
-   `/seller-studio/availability`
-   `/seller-studio/content`
-   `/seller-studio/verification`
-   `/seller-studio/settings`

Suggested admin routes:

-   `/admin/login`
-   `/admin`
-   `/admin/verifications`
-   `/admin/users`
-   `/admin/listings`
-   `/admin/bookings`
-   `/admin/reports`

Admin routes must be protected. Do not add an admin registration page.

------------------------------------------------------------------------

# 6. Technical frontend requirements

-   Use the existing React + Vite project. Do not replace the framework.
-   Use JavaScript unless the existing project is already configured for
    TypeScript.
-   Use Tailwind CSS and reusable components where appropriate.
-   Use Lucide icons.
-   Use React Router if routing is not already configured.
-   Keep API calls in a dedicated service/API layer.
-   Keep authentication/session handling centralised.
-   Keep role and route protection centralised.
-   Use environment variables for API base URLs and public map
    configuration.
-   Never put database credentials, payment secrets or private API keys
    in frontend code.
-   Use Cloudinary integration for persistent image uploads when backend
    configuration is available.
-   Use browser file selection and local preview for the UI; clearly
    distinguish preview from successful upload.
-   Use Google Maps integration when configured, with a usable list
    fallback.
-   Use realistic India-focused demo data, Indian cities and ₹ pricing.
-   Keep components maintainable and avoid one enormous component per
    page.
-   Preserve existing project files and working functionality.
-   Do not modify backend code unless a task explicitly requires a
    frontend/backend contract clarification.

------------------------------------------------------------------------

# 7. Phased Antigravity implementation plan

**Critical instruction:** Do not ask Antigravity to implement this
entire PRD in one run. Give it only one task at a time, in the order
below. Each task must be completed, tested and reviewed before starting
the next one.

Every task prompt should instruct Antigravity to: - Inspect the existing
frontend before editing. - Work only on the scope of the current task. -
Reuse the existing stack and project conventions. - Avoid breaking
completed work. - Avoid unrelated backend/database changes. - Make all
visible controls functional within the current scope. - Run the
available build/lint checks. - Report files changed, functionality
completed, tests run and known limitations. - Stop after the current
task. Do not continue to later tasks automatically.

## Task 0 --- Frontend inspection and implementation plan

Inspect the existing frontend project.

Report: - Current folder structure. - Existing routes and pages. -
Existing dependencies and styling setup. - Existing reusable
components. - Existing API/auth integration, if any. - What can be
reused and what is missing.

Do not make changes yet. Provide a short frontend implementation plan
mapped to the tasks below.

**Completion check:** We understand the current frontend and have a safe
implementation sequence.

## Task 1 --- Design system and shared application shell

Implement the shared visual foundation only.

Build: - Colour tokens and typography. - Spacing and layout
conventions. - Buttons, inputs, badges, modal/dialog and basic form
components. - Header/navigation shell. - Footer. - Responsive mobile
navigation. - Loading, empty and error state components.

Use the premium editorial fashion direction. Avoid generic repeated
cards and excessive rounded UI.

Do not build all pages yet.

**Completion check:** Shared components render consistently at desktop
and mobile widths.

## Task 2 --- Public landing page

Build the public homepage only.

Include: - Header and location entry point. - Editorial fashion hero. -
Search entry point. - Featured categories. - Featured dresses. -
Individual seller and rental shop previews. - Nearby/popular discovery
preview. - How it works and trust section. - Footer.

Use realistic India-focused demo content and ₹ pricing.

**Completion check:** Homepage is responsive, visually cohesive and its
navigation/search entry points work.

## Task 3 --- Marketplace browsing and search

Build: - Marketplace listing page. - Search input. - Seller type
filter. - Category, size, colour and price filters. - Location/city
filter. - Sorting. - Dress listing results. - Loading, empty and error
states. - Dress detail route entry.

Use a reusable listing data structure and centralised mock data/API
service.

**Completion check:** Search, filters and sorting update visible results
correctly.

## Task 4 --- Location and nearby discovery

Implement the frontend location experience.

Build: - Browser location permission request. - Manual city/area
selection fallback. - Nearby-first discovery state. - City
exploration. - Distance display when coordinates exist. - Map/list view
switch. - Map pin summaries and seller/listing links. - Graceful
fallback if map configuration is missing.

Prepare the Google Maps integration point using environment
configuration. Do not expose private keys.

**Completion check:** Location denial does not break browsing; manual
city selection works; map failure falls back to list view.

## Task 5 --- Authentication and account navigation

Build: - Customer registration. - Customer login. - Forgot/reset
password screens. - Form validation. - Logged-in navigation. - Protected
customer route handling. - Account menu. - Same-account seller
activation entry point.

Important: - Registration creates a customer account. - Do not ask users
to choose one exclusive role at registration. - Do not create a separate
seller login. - Do not add public admin registration. - Keep auth
integration in a replaceable service layer.

**Completion check:** Registration/login UI and protected navigation
work with the configured auth API or clearly isolated demo mode.

## Task 6 --- Customer dashboard

Build a simple customer workspace with: - Overview. - Upcoming
bookings. - Booking history. - Booking details/status. - Favourites. -
Profile. - Saved addresses. - Payment and deposit status display. -
Notifications.

Keep it simple and practical. Do not add unnecessary charts.

**Completion check:** Customer can navigate between sections and see
appropriate empty/demo states.

## Task 7 --- Individual seller public storefront

Build the individual seller public page as a distinct visual experience.

Required: - Instagram-inspired profile identity. - Avatar, name, bio,
location and ratings. - Follow/follower UI only if supported by the
product data. - Story-style highlights. - Fashion posts grid. -
Available dresses. - Curated collections. - Editorial hero with large
model/outfit imagery. - Layered/floating product previews where
suitable. - Subtle motion and image transitions. - Links to dress detail
and booking.

Do not create a plain Instagram clone. Combine social-profile elements
with a premium editorial fashion storefront.

**Completion check:** Seller storefront works as a public page, is
responsive and looks distinct from the homepage.

## Task 8 --- Rental shop public storefront

Build a separate rental shop lookbook experience.

Required: - Shop identity and profile details. - Large editorial
cover/hero. - Fashion collection imagery. - Category collections. -
Dress previews. - Size/colour options where available. - Location,
ratings and fulfillment information. - Dress detail and booking links. -
Subtle motion.

Do not reuse the individual seller layout unchanged.

**Completion check:** Shop storefront has a distinct lookbook identity
and works responsively.

## Task 9 --- Seller activation and workspace switching

Build the same-account seller activation flow.

Allow an authenticated customer to: - Activate an Individual Seller
profile. - Activate a Rental Shop profile. - Activate both profiles. -
Switch between customer and seller workspaces. - See verification
status. - Continue using the customer dashboard.

Do not create a new account or separate login.

**Completion check:** One user can access customer functionality and
both seller workspaces without logging in again.

## Task 10 --- Individual seller dashboard

Build a simple private dashboard for individual sellers.

Include: - Overview. - Edit profile/storefront. - Create/edit/archive
dress listings. - Upload multiple images with previews. - Set rental
prices and security deposit. - Set fixed packages and flexible date
preference. - Availability calendar and manual date blocks. - Booking
requests with approve/reject actions. - Confirmed rentals and return
status. - Posts, highlights and collections. - Reviews and seller
responses. - Delivery/pickup settings. - Verification status and
document submission UI.

Unverified sellers may prepare listings but must clearly see that they
cannot accept bookings until approved.

**Completion check:** Seller can manage the main storefront and listing
data through functional forms and state/API integration.

## Task 11 --- Rental shop dashboard

Build a separate shop management dashboard.

Include: - Overview. - Shop profile/storefront editor. - Dress listing
management. - Size/colour variants. - Stock quantity controls. - Image
uploads/previews. - Rental packages, prices and deposits. - Availability
and inventory management. - Instant booking management. - Collections
and promotional content. - Delivery and pickup settings. -
Dispatch/pickup/return status. - Reviews. - Verification status and
document submission.

**Completion check:** Shop can manage variants and inventory separately
from the public lookbook.

## Task 12 --- Dress detail, booking and checkout UI

Build the customer booking experience.

Include: - Dress image gallery and details. - Date selection. - Fixed
package/custom date selection. - Variant selection for rental shop
inventory. - Availability display. - Individual request-to-book flow. -
Rental shop instant booking flow. - Delivery/pickup selection. -
Address/pickup information. - Price breakdown with rental amount and
separate security deposit. - Checkout review. - Payment
pending/success/failure demo states. - Booking status page.

Do not claim that a payment is real or confirmed unless the backend
verifies it. Simulated payment must be labelled as demo behaviour.

**Completion check:** Both seller-type booking flows are represented
correctly and show the right next action.

## Task 13 --- Fulfillment, returns and booking management

Build: - Booking detail/status timeline. - Doorstep delivery states. -
Shop pickup states and verification-code display. - Dispatch and
delivery tracking display. - Return instructions and status. - Extension
request UI. - Cancellation request UI. - Late fee/deposit refund status
display. - Booking history updates.

Only display financial outcomes supplied by backend data or explicitly
labelled demo data.

**Completion check:** Customer and seller can understand the booking
lifecycle from request through return.

## Task 14 --- Admin login and dashboard

Build a separate protected admin experience.

Include: - Dedicated admin login page. - No public admin signup or role
selector. - Admin overview. - Seller verification queue. - Document
review detail. - Approve/reject/request-resubmission UI with reason. -
User and seller management. - Listing moderation. - Booking/payment
monitoring. - Reports/disputes area when supported. - Search, filters
and status labels.

Frontend route protection is not a substitute for backend authorization.

**Completion check:** Admin pages are separate from customer/seller
areas and require an authenticated admin session.

## Task 15 --- Integration, responsive QA and polish

Review the complete frontend.

Check: - All routes and navigation. - Customer, individual seller,
rental shop and admin access boundaries. - Responsive
desktop/tablet/mobile layouts. - Forms and validation. -
Loading/empty/error states. - Image loading and upload feedback. -
Location fallback. - ₹ currency display. - No dead buttons or misleading
success messages. - Accessibility and keyboard navigation. - Build/lint
errors. - API service consistency.

Fix only verified frontend issues. Report any backend-dependent features
that cannot yet be fully tested.

**Completion check:** The frontend is coherent, navigable and
demonstration-ready, with limitations clearly documented.

------------------------------------------------------------------------

# 8. Definition of done

The frontend is considered demonstration-ready only when:

-   A visitor can explore the public marketplace.
-   A customer can register/login and use the customer dashboard.
-   A customer can activate seller functionality on the same account.
-   Individual Seller and Rental Shop public storefronts are distinct
    and polished.
-   Individual Seller and Rental Shop dashboards are separate and
    usable.
-   Admin has a separate protected login and dashboard.
-   Nearby discovery and city exploration have a usable experience.
-   Dress detail and both booking workflows can be demonstrated.
-   Delivery/pickup and booking statuses are visible.
-   Prices are shown in ₹.
-   The major flows work on desktop and mobile.
-   Demo/simulated behaviour is clearly distinguished from real backend
    functionality.

**Final instruction to Antigravity:** Implement only the task explicitly
provided in the current prompt. Do not attempt the entire PRD at once.
Complete, test and report that task before proceeding.
