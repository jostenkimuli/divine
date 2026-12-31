import {
  Crimson_Pro,
  Cormorant_Garamond,
  DM_Sans,
  DM_Serif_Display,
  EB_Garamond,
  Inter,
  Lato,
  Libre_Baskerville,
  Lora,
  Merriweather,
  Montserrat,
  Nunito,
  Open_Sans,
  Playfair_Display,
  Poppins,
  Raleway,
  Source_Sans_3,
} from "next/font/google";

// Self-hosted Google fonts via next/font. Only the two default fonts are preloaded;
// optional fonts use preload:false so browsers download only the families in use.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-family-inter",
  display: "swap",
  preload: true,
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-family-playfair",
  display: "swap",
  preload: true,
});

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-family-open-sans",
  display: "swap",
  preload: false,
});

const lato = Lato({
  weight: ["300", "400", "700", "900"],
  subsets: ["latin"],
  variable: "--font-family-lato",
  display: "swap",
  preload: false,
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-family-montserrat",
  display: "swap",
  preload: false,
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-family-source-sans",
  display: "swap",
  preload: false,
});

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-family-nunito",
  display: "swap",
  preload: false,
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-family-dm-sans",
  display: "swap",
  preload: false,
});

const raleway = Raleway({
  subsets: ["latin"],
  variable: "--font-family-raleway",
  display: "swap",
  preload: false,
});

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-family-poppins",
  display: "swap",
  preload: false,
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-family-lora",
  display: "swap",
  preload: false,
});

const merriweather = Merriweather({
  subsets: ["latin"],
  variable: "--font-family-merriweather",
  display: "swap",
  preload: false,
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-family-cormorant",
  display: "swap",
  preload: false,
});

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-family-eb-garamond",
  display: "swap",
  preload: false,
});

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  variable: "--font-family-libre-baskerville",
  display: "swap",
  preload: false,
});

const dmSerif = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-family-dm-serif",
  display: "swap",
  preload: false,
});

const crimson = Crimson_Pro({
  subsets: ["latin"],
  variable: "--font-family-crimson",
  display: "swap",
  preload: false,
});

// Every variable class lives on <html> so --font-family-* tokens are always available
// for site-wide overrides and instant admin live previews.
export const fontVariableClasses = [
  inter.variable,
  playfair.variable,
  openSans.variable,
  lato.variable,
  montserrat.variable,
  sourceSans.variable,
  nunito.variable,
  dmSans.variable,
  raleway.variable,
  poppins.variable,
  lora.variable,
  merriweather.variable,
  cormorant.variable,
  ebGaramond.variable,
  libreBaskerville.variable,
  dmSerif.variable,
  crimson.variable,
].join(" ");
