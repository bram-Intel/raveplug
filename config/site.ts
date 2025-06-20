export type SiteConfig = typeof siteConfig;

const links = {
  snap: "/",
  instagram: "",
  tiktok: "",
  whatsapp: ""
};

export const siteConfig = {
  name: "Rave Plug",
  description: "Your go-to tickets marketplace.",
  url: "https://rave-plug.vercel.app",
  ogImage: "",
  links,
  footerNav: [
    {
      title: "Help",
      items: [
        {
          title: "About",
          href: "/about",
          external: false,
        },
        {
          title: "Contact",
          href: "/contact",
          external: false,
        },
        {
          title: "Terms",
          href: "/terms",
          external: false,
        },
        {
          title: "Privacy",
          href: "/privacy",
          external: false,
        },
      ],
    },
    {
      title: "Social",
      items: [
        {
          title: "Snap",
          href: links.snap,
          external: true,
        },
{
          title: "Instagram",
          href: links.instagram,
          external: true,
        },
{
          title: "TikTok",
          href: links.tiktok,
          external: true,
        },
{
          title: "Whatsapp",
          href: links.whatsapp,
          external: true,
        }
      ],
    },
    {
      title: "Events",
      items: [
        {
          title: "Events in Abuja",
          href: "/search?q=abuja",
          external: false,
        },
        {
          title: "Events in Lagos",
          href: "/search?q=lagos",
          external: false,
        },
      ],
    },
  ],
};
