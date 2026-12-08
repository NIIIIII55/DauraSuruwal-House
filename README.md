# DauraSuruwal House – Men's Traditional Nepali Wear Store

## Project Title
**DauraSuruwal House – Men's Traditional Nepali Wear Store**

## Description
DauraSuruwal House is a front-end e-commerce web application built for a shop selling traditional Nepali menswear. It allows customers to browse products, get personalized size recommendations based on their body measurements, choose to buy or rent premium festival and wedding outfits, manage a shopping cart and wishlist, and leave product reviews. The application is built entirely using HTML, CSS, and Vanilla JavaScript, with all data persisting locally in the user's browser via `localStorage`.

## Features
- **Product Catalog:** 18 traditional menswear products across 6 categories (Daura-Suruwal Sets, Dhaka Topi, Waistcoats, Patuka, Festival Bundles, Wedding Sets).
- **Smart Size Recommendation:** Users enter their chest, waist, and height to receive a tailored size suggestion (S, M, L, XL) with a dynamic size chart.
- **Buy or Rent:** Premium wedding and festival items can be added to the cart as a purchase or a rental.
- **Dynamic Cart & Wishlist:** Slide-out sidebars with product images, real-time quantity adjustments (`+`/`-`), and item removal.
- **Checkout Summary:** A dynamic bill calculation that itemizes purchases and rentals.
- **Product Reviews:** Users can add star ratings and text reviews for any product (validated via RegEx).
- **Persistent State:** The cart, wishlist, and reviews are saved in `localStorage` so they survive a page refresh.
- **Responsive UI:** Fully responsive layout using CSS Grid and Flexbox, featuring a premium full-screen hero section and smooth hover animations.
- **Accessibility & Semantics:** Built with semantic HTML (`<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`) and ARIA-friendly labels.

## Technologies Used
- **HTML5:** Semantic structure, forms, and accessible components.
- **CSS3:** CSS Variables (`:root`), Flexbox, CSS Grid, Positioning, Transitions, and Media Queries for responsive design.
- **JavaScript (Vanilla):** DOM manipulation, Event Delegation, Array methods (`.map`, `.filter`, `.reduce`), Error Handling (`try...catch`, `throw`), and Regular Expressions (RegEx).
- **LocalStorage API:** For client-side data persistence.

## Instructions to Run the Project
1. Clone or download this repository to your local machine.
2. Ensure all files (`index.html`, `style.css`, `data.js`, `app.js`, and the `images/` folder) are in the same directory.
3. Open `index.html` in any modern web browser (Chrome, Firefox, Edge, Safari).
4. No installation, build tools, or local server is strictly required.

*(Optional)* If you are using VS Code, it is recommended to use the **Live Server** extension:
- Right-click `index.html` and select **"Open with Live Server"**.

## Project Structure
```text
daurasuruwal-house/
├── index.html          # Main HTML structure
├── style.css           # All styling and responsive layout
├── data.js             # Product data array (18 products)
├── app.js              # All application logic (cart, filters, modals)
├── images/             # Local product images and hero background
└── README.md           # Project documentation