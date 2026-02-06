# Testing Social Sharing - Quick Guide

## 🎯 Quick Test Checklist

### Before Testing

1. Deploy your site to production or use a public URL
2. Ensure `NEXT_PUBLIC_APP_URL` is set in your environment variables

### Test Your Links

#### 1. **Facebook/Meta Debugger**

🔗 <https://developers.facebook.com/tools/debug/>

**Steps:**

1. Go to the debugger
2. Enter your URL (e.g., `https://raveplugng.com`)
3. Click "Debug"
4. Click "Scrape Again" if you've made changes

**What to check:**

- ✅ Title: "Rave Plug - Nigeria's Premier Event Ticketing Platform"
- ✅ Description appears correctly
- ✅ Logo image is displayed (2048x2048 PNG)
- ✅ No errors or warnings

**Test an event page:**

- Enter: `https://raveplug.com/events/[event-id]`
- ✅ Event name in title
- ✅ Event description
- ✅ Event image or logo

---

#### 2. **Twitter Card Validator**

🔗 <https://cards-dev.twitter.com/validator>

**Steps:**

1. Go to the validator
2. Enter your URL
3. Click "Preview card"

**What to check:**

- ✅ Card type: "Summary Card with Large Image"
- ✅ Title displays correctly
- ✅ Description is present
- ✅ Logo image appears

---

#### 3. **LinkedIn Post Inspector**

🔗 <https://www.linkedin.com/post-inspector/>

**Steps:**

1. Go to the inspector
2. Enter your URL
3. Click "Inspect"

**What to check:**

- ✅ Title appears
- ✅ Description appears
- ✅ Image displays

---

#### 4. **WhatsApp Preview**

**Steps:**

1. Send the link to yourself on WhatsApp
2. Check the preview before sending

**What to check:**

- ✅ Logo appears
- ✅ Title shows
- ✅ Description preview

---

#### 5. **Google Rich Results Test**

🔗 <https://search.google.com/test/rich-results>

**Steps:**

1. Go to the tool
2. Enter an event page URL
3. Click "Test URL"

**What to check:**

- ✅ Event structured data detected
- ✅ No errors
- ✅ Event details shown (name, date, location, price)

---

## 📱 Manual Testing

### Test on Different Platforms

1. **Copy a link and paste it into:**
   - Facebook post composer
   - Twitter tweet composer
   - WhatsApp message
   - LinkedIn post
   - Telegram message

2. **Expected Result:**
   - Preview appears automatically
   - Logo/image displays
   - Title and description are visible
   - Link looks professional

---

## 🔍 SEO Testing

### 1. **Check Robots.txt**

Visit: `https://raveplug.com/robots.txt`

**Should show:**

```
User-agent: *
Allow: /
Disallow: /admin/
...
```

### 2. **Check Sitemap**

Visit: `https://raveplug.com/sitemap.xml`

**Should show:**

- All static pages (home, events, about, etc.)
- All event pages
- Proper XML format

### 3. **View Page Source**

Right-click on any page → "View Page Source"

**Check for:**

- `<meta property="og:title"...`
- `<meta property="og:description"...`
- `<meta property="og:image"...`
- `<meta name="twitter:card"...`
- `<script type="application/ld+json">` (structured data)

---

## 🐛 Common Issues & Fixes

### Issue: Preview not showing

**Fix:**

1. Clear cache on social platform (use debugger tools)
2. Ensure images are publicly accessible
3. Check `NEXT_PUBLIC_APP_URL` is correct
4. Rebuild and redeploy

### Issue: Old preview showing

**Fix:**

1. Use Facebook Debugger → "Scrape Again"
2. Clear Twitter cache (takes up to 7 days)
3. Wait 24 hours for natural cache refresh

### Issue: Image not loading

**Fix:**

1. Verify image is in `/public` folder
2. Check image size (< 8MB)
3. Ensure image URL is absolute, not relative
4. Test image URL directly in browser

### Issue: Different preview on different platforms

**Fix:**

- Each platform has different requirements
- Facebook prefers 1200x630
- Twitter supports 1200x630 or 1:1
- Current 2048x2048 logo works but may be cropped

---

## ✅ Production Checklist

Before going live:

- [ ] Environment variable `NEXT_PUBLIC_APP_URL` is set correctly
- [ ] Deployed to production
- [ ] Tested all social platforms
- [ ] Submitted sitemap to Google Search Console
- [ ] Verified robots.txt is accessible
- [ ] Checked page source for meta tags
- [ ] Tested 3+ event pages for dynamic metadata
- [ ] Updated Twitter handle from `@raveplug` if needed
- [ ] Added Google Search Console verification token
- [ ] Created optimized OG image (optional, recommended)

---

## 📸 Expected Social Share Preview

### Home Page

```
[Logo Image]
Rave Plug - Nigeria's Premier Event Ticketing Platform
Discover and book tickets to the hottest events in Nigeria...
raveplug.com
```

### Event Page

```
[Event Image or Logo]
Event Name - Saturday, March 15, 2026
Join us for an unforgettable experience...
raveplug.com/events/xyz123
```

### Other Pages

```
[Logo Image]
Page Title - Rave Plug
Page description...
raveplug.com/page-url
```

---

## 🎉 Success Indicators

You'll know it's working when:

1. ✅ Links automatically generate rich previews
2. ✅ Logo appears in all social shares
3. ✅ Event pages show event-specific info
4. ✅ No broken images or missing data
5. ✅ Professional appearance on all platforms

---

**Need Help?** Check the main SEO_SETUP.md guide for detailed troubleshooting.
