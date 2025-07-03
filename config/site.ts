export type SiteConfig = typeof siteConfig;

const links = {
  snap: "/",
  instagram: "",
  tiktok: "https://www.tiktok.com/@theraveplugng",
  whatsapp: "",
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
  ],
};
