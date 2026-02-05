# SEO and Social Sharing Setup Guide

This document outlines all the SEO optimizations and social sharing improvements made to Rave Plug.

## ✅ What Has Been Implemented

### 1. **Root Metadata Configuration** (`app/layout.tsx`)
- Comprehensive metadata with title templates
- Open Graph (OG) tags for Facebook, LinkedIn, WhatsApp sharing
- Twitter Card tags for Twitter sharing
- Proper favicon and Apple touch icons
- Web manifest integration
- Robots meta tags for search engine crawling
- Keywords and description optimization

### 2. **Dynamic Event Metadata** (`app/events/[id]/layout.tsx`)
- Server-side metadata generation for each event
- Event-specific OG tags with event details
- Twitter cards with event information
- Canonical URLs to prevent duplicate content
- Event-specific keywords based on category and location

### 3. **Page-Specific Metadata**
Created layout files with optimized metadata for:
- ✅ Home page (`app/page.tsx`)
- ✅ Events listing (`app/events/layout.tsx`)
- ✅ Search page (`app/search/layout.tsx`)
- ✅ About page (`app/about/layout.tsx`)
- ✅ Contact page (`app/contact/layout.tsx`)
- ✅ Services page (`app/services/layout.tsx`)
- ✅ Privacy Policy (`app/privacy/page.tsx`)
- ✅ Terms & Conditions (`app/terms/page.tsx`)

### 4. **Structured Data (JSON-LD)**
- `EventStructuredData` component for rich event snippets in search results
- `OrganizationStructuredData` for brand recognition
- Implements Schema.org standards for better SEO

### 5. **SEO Files**
- ✅ `robots.txt` - Controls search engine crawling
- ✅ `site.webmanifest` - PWA support and mobile optimization
- ✅ `sitemap.ts` - Dynamic sitemap generation (includes all events)

### 6. **Utility Files**
- `lib/metadata.ts` - Centralized SEO configuration

## 🔧 Required Configuration Steps

### Step 1: Environment Variables
Ensure your `.env.local` file has the correct URL:

```bash
NEXT_PUBLIC_APP_URL=https://raveplug.com
# For local development, use:
# NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 2: Update Social Media Handles
In the following files, replace `@raveplug` with your actual Twitter handle:

1. `app/layout.tsx` (line with `creator: "@raveplug"`)
2. All layout files in `app/*/layout.tsx`
3. `lib/metadata.ts`

### Step 3: Google Search Console Verification
1. Go to [Google Search Console](https://search.google.com/search-console)
2. Add your property (raveplug.com)
3. Get the verification token
4. Update `app/layout.tsx`:
   ```typescript
   verification: {
     google: "your-actual-verification-token-here",
   }
   ```

### Step 4: Create Optimized OG Image (Recommended)
While the current logo works for social sharing, it's recommended to create a dedicated Open Graph image:

**Specifications:**
- **Size:** 1200 x 630 pixels (optimal for all platforms)
- **Format:** PNG or JPG
- **File size:** Under 1MB
- **Content:** Should include:
  - Rave Plug logo
  - Tagline: "Nigeria's Premier Event Ticketing Platform"
  - Vibrant background matching your brand

**How to use:**
1. Create the image at 1200x630px
2. Save it as `public/og-image.png`
3. Update `lib/metadata.ts`:
   ```typescript
   ogImage: "/og-image.png"
   ```

### Step 5: Submit Sitemap to Search Engines
Your sitemap is automatically generated at: `https://raveplug.com/sitemap.xml`

**Google:**
1. Go to [Google Search Console](https://search.google.com/search-console)
2. Select your property
3. Navigate to "Sitemaps"
4. Submit: `https://raveplug.com/sitemap.xml`

**Bing:**
1. Go to [Bing Webmaster Tools](https://www.bing.com/webmasters)
2. Add your site
3. Submit sitemap: `https://raveplug.com/sitemap.xml`

### Step 6: Update robots.txt (Production)
Once deployed, verify `robots.txt` is accessible at:
`https://raveplug.com/robots.txt`

## 📱 Testing Social Sharing

### Test Your Links:
1. **Facebook Debugger:** https://developers.facebook.com/tools/debug/
   - Enter: `https://raveplug.com`
   - Click "Scrape Again" to refresh cache

2. **Twitter Card Validator:** https://cards-dev.twitter.com/validator
   - Enter your URL
   - Verify the card displays correctly

3. **LinkedIn Post Inspector:** https://www.linkedin.com/post-inspector/
   - Enter your URL
   - Check preview

4. **WhatsApp:**
   - Send a link to yourself
   - Verify preview appears with logo

### What You Should See:
- ✅ Rave Plug logo
- ✅ Event name/title
- ✅ Event description
- ✅ Event date and venue (for event pages)

## 🎯 SEO Best Practices Implemented

### Technical SEO:
- ✅ Proper HTML semantic structure
- ✅ Fast page load times (Next.js optimization)
- ✅ Mobile-responsive design
- ✅ HTTPS (ensure in production)
- ✅ Canonical URLs
- ✅ Structured data (JSON-LD)

### On-Page SEO:
- ✅ Unique title tags for each page
- ✅ Descriptive meta descriptions
- ✅ Relevant keywords
- ✅ Proper heading hierarchy (H1, H2, etc.)
- ✅ Alt text for images

### Content SEO:
- ✅ Dynamic event pages with unique content
- ✅ Location-based keywords (Lagos, Abuja, etc.)
- ✅ Category-specific keywords (concerts, festivals, etc.)

## 📊 Monitoring & Analytics

### Recommended Tools:
1. **Google Search Console** - Monitor search performance
2. **Google Analytics** - Track user behavior
3. **Bing Webmaster Tools** - Additional search insights

### Key Metrics to Track:
- Organic search traffic
- Click-through rate (CTR)
- Average position in search results
- Page load speed
- Mobile usability

## 🚀 Next Steps

### Immediate:
1. ✅ Deploy these changes to production
2. ✅ Update environment variables
3. ✅ Submit sitemap to Google and Bing
4. ✅ Verify social sharing previews

### Short-term (1-2 weeks):
1. Create optimized OG image (1200x630)
2. Set up Google Search Console
3. Add Google Analytics
4. Monitor indexing progress

### Long-term:
1. Create event-specific OG images (dynamic)
2. Build quality backlinks
3. Optimize page load speeds further
4. Create a blog for content marketing
5. Implement local SEO for Nigerian cities

## 📝 File Structure

```
app/
├── layout.tsx                          # Root metadata + OG tags
├── page.tsx                            # Home page metadata
├── sitemap.ts                          # Dynamic sitemap
├── events/
│   ├── layout.tsx                      # Events listing metadata
│   └── [id]/
│       ├── layout.tsx                  # Dynamic event metadata
│       └── page.tsx                    # Event page with structured data
├── search/layout.tsx                   # Search metadata
├── about/layout.tsx                    # About metadata
├── contact/layout.tsx                  # Contact metadata
├── services/layout.tsx                 # Services metadata
├── privacy/page.tsx                    # Privacy metadata
└── terms/page.tsx                      # Terms metadata

components/
├── EventStructuredData.tsx             # Event JSON-LD
└── OrganizationStructuredData.tsx      # Organization JSON-LD

lib/
└── metadata.ts                         # Centralized SEO config

public/
├── logo.png                            # Current OG image (2048x2048)
├── robots.txt                          # Search engine instructions
└── site.webmanifest                    # PWA manifest
```

## ❓ Troubleshooting

### Social sharing not showing preview:
1. Clear Facebook/Twitter cache using debugger tools
2. Ensure `NEXT_PUBLIC_APP_URL` is set correctly
3. Verify image is publicly accessible
4. Check image meets size requirements (< 8MB for OG)

### Sitemap not generating:
1. Check Convex connection in production
2. Verify `api.events.get` is accessible
3. Check Next.js build logs for errors

### Search engines not indexing:
1. Verify robots.txt is accessible
2. Submit sitemap to Google Search Console
3. Check for crawl errors in Search Console
4. Ensure pages are not blocked by robots meta tags

## 📞 Support

For questions or issues:
1. Check Next.js metadata documentation: https://nextjs.org/docs/app/api-reference/functions/generate-metadata
2. Review Open Graph protocol: https://ogp.me/
3. Check Schema.org for structured data: https://schema.org/Event

---

**Last Updated:** 2026-02-05
**Version:** 1.0.0
