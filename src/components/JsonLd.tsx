import { brand } from "@/lib/brand";

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: brand.nameFull,
  alternateName: brand.nameFr,
  url: brand.url,
  description: brand.description,
  foundingDate: "2024",
  areaServed: {
    "@type": "Country",
    name: "Cameroon",
  },
  serviceType: [
    "Gender-based violence reporting",
    "Anonymous crisis reporting",
    "GBV support referral",
    "Sexual assault support",
    "Child abuse reporting",
  ],
};

const webApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: brand.nameFull,
  url: brand.url,
  description: brand.description,
  applicationCategory: "HealthApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "XAF",
  },
};

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to report GBV anonymously on SafeVoice Cameroon",
  description: "Step-by-step guide to anonymously reporting gender-based violence in Cameroon.",
  step: [
    {
      "@type": "HowToStep",
      name: "Choose incident type",
      text: "Select GBV, Sexual Assault, Child Abuse, Trafficking, Harassment, or Other. No login required.",
    },
    {
      "@type": "HowToStep",
      name: "Add location (optional)",
      text: "Region, town, quarter – helps connect you with support near you.",
    },
    {
      "@type": "HowToStep",
      name: "Describe what happened",
      text: "Type or speak in any language. French, English, Pidgin, Ewondo, Fulfulde, and 50+ more supported.",
    },
    {
      "@type": "HowToStep",
      name: "Choose how to stay in touch",
      text: "Anonymous inbox, WhatsApp bridge, or share your number. You control all contact.",
    },
    {
      "@type": "HowToStep",
      name: "Get help",
      text: "AI matches you with verified organisations. Save your case code to check for replies.",
    },
  ],
};

export default function JsonLd() {
  const scripts = [
    organizationSchema,
    webApplicationSchema,
    howToSchema,
  ];

  return (
    <>
      {scripts.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}
