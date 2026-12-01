# WanderBD – Travel Agency Website

A modern, clean and fully responsive travel agency website built as a university course project.

## Features

- **7 Pages**: Home, Destinations, Tour Packages, Package Details, Booking, About Us, Contact
- **Responsive Design**: Works on desktop, tablet and mobile
- **Modern UI**: Tailwind CSS with custom color palette (Deep Navy, Sky Blue, Coral Orange)
- **Reusable Components**: Navbar, Footer, DestinationCard, PackageCard, SectionTitle
- **Sample Data**: Realistic destinations from Bangladesh (Cox's Bazar, Sajek Valley, Sylhet, Bandarban, Sundarbans) plus international options

## Tech Stack

- React.js (Vite)
- Tailwind CSS v4
- React Router DOM

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/          # Page components
├── data/           # Sample destinations & packages data
├── App.jsx         # Router setup
├── index.css       # Tailwind + custom styles
└── main.jsx
```

## Color Palette

| Role              | Hex       |
|-------------------|-----------|
| Primary           | #12304A   |
| Secondary         | #3B82C4   |
| Accent            | #FF795B   |
| Background        | #FFFFFF   |
| Secondary BG      | #F5F7FA   |

## Notes

- This is a UI-focused project. Booking and contact forms show success states but do not connect to a backend.
- Images are loaded from Unsplash for demonstration purposes.
