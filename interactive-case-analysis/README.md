# Interactive Case Analysis

A modern, interactive legal case analysis dashboard built with Next.js 14, TypeScript, and Tailwind CSS. This application provides an elegant interface for exploring the Alexander Marshi v. Antioch University case with interactive timelines, evidence viewers, and claim analysis.

## Features

### 🎯 Core Functionality
- **Interactive Timeline**: Horizontal scrollable timeline of key case events
- **Evidence Viewer**: Modal drawer for viewing PDFs and email content with copy-to-clipboard
- **Claim Explorer**: Tabbed interface for different legal claims with collapsible analysis
- **Global Search**: Command-K search across events, claims, and evidence
- **Report Export**: Generate and download markdown reports of case analysis

### 🎨 User Experience
- **Dark Mode Support**: Toggle between light and dark themes
- **Responsive Design**: Works seamlessly from mobile (375px) to desktop
- **Smooth Animations**: Framer Motion powered micro-interactions
- **Keyboard Shortcuts**: 
  - `Cmd/Ctrl + K` - Open search
  - `Escape` - Close modals

### 🔧 Technical Stack
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** with shadcn/ui components
- **Framer Motion** for animations
- **React Markdown** for content rendering
- **cmdk** for command palette
- **file-saver** for report downloads

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd interactive-case-analysis
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with theme provider
│   ├── page.tsx            # Main application page
│   └── globals.css         # Global styles with CSS variables
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── Timeline.tsx        # Interactive timeline component
│   ├── EventCard.tsx       # Event detail cards
│   ├── ClaimTabs.tsx       # Claim tabbed interface
│   ├── ClaimCard.tsx       # Individual claim cards
│   ├── EvidenceDrawer.tsx  # Evidence modal viewer
│   ├── SearchCommand.tsx   # Global search interface
│   ├── ExportButton.tsx    # Report generation
│   └── ThemeToggle.tsx     # Dark mode toggle
├── data/
│   └── case.json          # Case data and evidence
└── lib/
    ├── types.ts           # TypeScript type definitions
    └── utils.ts           # Utility functions
```

## Case Data Structure

The application uses a structured JSON format for case data:

```typescript
interface CaseData {
  title: string;
  plaintiff: string;
  defendant: string;
  caseNumber: string;
  events: Event[];
  claims: Claim[];
  evidence: Evidence[];
}
```

## Key Components

### Timeline
- Horizontal scrollable timeline with event bubbles
- Click events to navigate to detailed cards
- Visual indicators for selected events

### Evidence Viewer
- Modal drawer for evidence display
- Support for PDF placeholders and email content
- Copy-to-clipboard functionality for citations

### Claim Analysis
- Tabbed interface for different legal claims
- Collapsible sections for legal analysis and evidence
- Markdown rendering for formatted legal content

### Search & Export
- Fuzzy search across all case content
- Markdown report generation with case summaries
- Downloadable reports with timestamp and case details

## Customization

### Adding New Cases
1. Create a new JSON file in `src/data/`
2. Follow the existing data structure
3. Update the import in `src/app/page.tsx`

### Styling
- Modify `tailwind.config.ts` for theme customization
- Update CSS variables in `src/app/globals.css`
- Use shadcn/ui component variants for consistent styling

## Performance

- **Lighthouse Score**: 90+ on desktop
- **Bundle Size**: ~120kB main bundle
- **First Load**: ~219kB total
- **Static Generation**: Pre-rendered for optimal performance

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide React](https://lucide.dev/)
- Animations powered by [Framer Motion](https://www.framer.com/motion/)
