export const roster = [
  {
    id: "caiiro",
    name: "Caiiro",
    image: "/images/artists/Caiiro-VIII.webp",
    logo: "/images/caiiro-logo-branco.webp",
    bio: "Renowned for his emotionally charged soundscapes and powerful Afro-Tech sets, Caiiro is one of Africa's most prominent electronic music exports.",
  },
  {
    id: "enoonapa",
    name: "Enoo Napa",
    image: "/images/artists/Enoo-Napa0374.webp",
    logo: "/images/enoo_napa_logotipo.svg",
    bio: "Delivering cutting-edge Afro-Electronic music with a signature edge, Enoo Napa brings raw energy and futuristic sounds to the collective.",
  },
  {
    id: "djeff",
    name: "DJEFF",
    image: "/images/artists/Djeff_profile_photo.webp",
    logo: "/images/logo_djeff.svg",
    bio: "DJEFF is a DJ and producer born in Lisbon to Angolan and Cape Verdean roots, known for blending African heritage with forward-thinking electronic music and house.",
  },
  {
    id: "breyth",
    name: "BREYTH",
    image: "/images/artists/breyth-photo-main.webp",
    logo: "/images/logo_breyth_white.svg",
    bio: "An established name in the Afro House scene, BREYTH blends charisma and raw energy into every set. Born in Angola and shaped by Lisbon, he has over 27 million streams across all digital platforms.",
  },
] as const

export function findArtist(slug: string) {
  return roster.find(artist => artist.id === slug)
}
