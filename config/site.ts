export type SiteConfig = typeof siteConfig;

const links = {
  x: "/",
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
          href: "/",
          external: false,
        },
        {
          title: "Contact",
          href: "/",
          external: false,
        },
        {
          title: "Terms",
          href: "/",
          external: false,
        },
        {
          title: "Privacy",
          href: "",
          external: false,
        },
      ],
    },
    {
      title: "Social",
      items: [
        {
          title: "X",
          href: links.x,
          external: true,
        },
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
