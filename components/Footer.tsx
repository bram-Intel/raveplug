"use client";
import Link from "next/link";
import { Shell } from "./shell";
import { siteConfig } from "@/config/site";
import logo from "@/images/ravelogo2.png";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone } from "@fortawesome/free-solid-svg-icons";
import {
  faSnapchat,
  faTiktok,
  faWhatsapp,
} from "@fortawesome/free-brands-svg-icons";

export function SiteFooter() {
  return (
    <footer className="w-full bg-black text-white px-6">
      <Shell>
        <section className="flex flex-col gap-10 lg:flex-row lg:gap-20">
          <section>
            <Link href="/" className="flex w-fit items-center space-x-2">
              <Image
                src={logo}
                alt="logo"
                width={100}
                height={100}
                className="bg-red-400 rounded-lg"
              />
              <span className="sr-only">Home</span>
            </Link>
          </section>
          <section className="grid flex-1 grid-cols-1 gap-10 xxs:grid-cols-2 sm:grid-cols-4">
            {siteConfig.footerNav.map((item) => (
              <div key={item.title} className="space-y-3">
                <h4 className="font-extrabold text-xl text-red-400">
                  {item.title}
                </h4>
                <ul className="space-y-2.5">
                  {item.items.map((link) => (
                    <li key={link.title}>
                      <Link
                        href={link.href}
                        target={link?.external ? "_blank" : undefined}
                        rel={link?.external ? "noreferrer" : undefined}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.title}
                        <span className="sr-only">{link.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="flex gap-6">
              <Link
                href="https://snapchat.com/add/theraveplugng"
                target="_blank"
              >
                <FontAwesomeIcon
                  icon={faSnapchat}
                  className="w-7 h-7 text-muted-foreground hover:cursor-pointer hover:text-white"
                />
              </Link>
              <Link href="https://wa.me/2347054879560" target="_blank">
                <FontAwesomeIcon
                  icon={faWhatsapp}
                  className="w-7 h-7 text-muted-foreground hover:cursor-pointer hover:text-white"
                />
              </Link>
              <Link href="tel:07041720078" target="_blank">
                <FontAwesomeIcon
                  icon={faPhone}
                  className="w-7 h-7 text-muted-foreground hover:cursor-pointer hover:text-white"
                />
              </Link>
              <Link
                href="https://www.tiktok.com/@theraveplugng"
                target="_blank"
              >
                <FontAwesomeIcon
                  icon={faTiktok}
                  className="w-7 h-7 text-muted-foreground hover:cursor-pointer hover:text-white"
                />
              </Link>
            </div>
          </section>
        </section>
        <section className="flex items-center space-x-4">
          <div className="flex-1 text-left text-sm leading-loose text-muted-foreground">
            Built by{" "}
            <Link
              href="https://elameendk.dev"
              target="_blank"
              rel="noreferrer"
              className="font-semibold transition-colors hover:text-foreground"
            >
              Alamin
              <span className="sr-only">Portfolio</span>
            </Link>
            .
          </div>
        </section>
      </Shell>
    </footer>
  );
}
