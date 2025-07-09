"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

const services = [
  {
    id: "bookARide",
    name: "Book a Ride",
    icon: "https://img.icons8.com/ios/50/car--v1.png",
  },
  {
    id: "manageEvents",
    name: "Event Management & Promotion",
    icon: "https://img.icons8.com/dotty/80/event-accepted.png",
  },
];

export default function OtherServices() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  };

  return (
    <section className="py-16 px-6 bg-neutral-700">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl font-bold mb-8 text-center">
            Other Services by <span className="text-red-400">Rave Plug</span>
          </h2>
        </motion.div>

        <motion.div
          className="grid grid-cols-2 gap-4 md:px-52"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {services.map((service) => (
            <motion.div
              className="h-full "
              key={service.id}
              variants={itemVariants}
            >
              <Link
                href={`/services`}
                className="bg-neutral-600 border border-red-200 flex flex-col justify-center items-center hover:bg-secondary/85 h-full rounded-xl p-6 text-center transition-colors"
              >
                <Image
                  src={service.icon}
                  width={50}
                  height={50}
                  alt={service.name}
                />
                <h3 className="md:text-lg font-medium">{service.name}</h3>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
