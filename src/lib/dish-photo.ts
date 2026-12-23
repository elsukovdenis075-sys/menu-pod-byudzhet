const PHOTOS = {
  porridge: "https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&w=900&q=70",
  eggs: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=70",
  pancakes: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=900&q=70",
  cottage: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=70",
  salad: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=70",
  bowl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=70",
  soup: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=70",
  pasta: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=70",
  chicken: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=900&q=70",
  fish: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=70",
  meat: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=70",
  rice: "https://images.unsplash.com/photo-1516684669134-de6f7c473a2a?auto=format&fit=crop&w=900&q=70",
  potato: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=70",
  vegetables: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=70",
  dessert: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=70",
  sandwich: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=70",
  shrimp: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=900&q=70",
  holiday: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=70",
  syrniki: "https://upload.wikimedia.org/wikipedia/commons/2/27/Syrniki.jpg",
  omelet: "https://images.unsplash.com/photo-1510693206972-df098062cb71?auto=format&fit=crop&w=900&q=70",
  borscht: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Ukrainian_borscht.jpg/960px-Ukrainian_borscht.jpg",
  chickenSoup: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Chicken_noodle_soup.jpg/960px-Chicken_noodle_soup.jpg",
  pilaf: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=70",
  cutlets: "https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=900&q=70",
  greek: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=70",
  bakedChicken: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=900&q=70",
} as const;

type PhotoKey = keyof typeof PHOTOS;

const RULES: { key: PhotoKey; needles: string[] }[] = [
  { key: "holiday", needles: ["оливье", "шуб", "мимоза", "винегрет", "новогод"] },
  { key: "greek", needles: ["греческ"] },
  { key: "shrimp", needles: ["кревет"] },
  { key: "borscht", needles: ["борщ"] },
  { key: "chickenSoup", needles: ["куриный суп", "суп с лапш"] },
  { key: "fish", needles: ["рыб", "лосос", "треск", "минтай", "форел", "сельд", "уха"] },
  { key: "soup", needles: ["суп", "щи", "солянк", "рассольник"] },
  { key: "pasta", needles: ["паста", "макарон", "лазан", "карбонар", "лапш"] },
  { key: "salad", needles: ["салат", "винегрет"] },
  { key: "syrniki", needles: ["сырник"] },
  { key: "omelet", needles: ["омлет"] },
  { key: "cottage", needles: ["творог", "йогурт"] },
  { key: "pilaf", needles: ["плов"] },
  { key: "cutlets", needles: ["котлет"] },
  { key: "bakedChicken", needles: ["грудк"] },
  { key: "pancakes", needles: ["блин", "оладь", "драник"] },
  { key: "eggs", needles: ["омлет", "яичниц", "яйц", "шакшук", "флорентин"] },
  { key: "porridge", needles: ["каша", "овсян", "греч", "пшен", "манк", "перлов"] },
  { key: "sandwich", needles: ["бутерброд", "тост", "лаваш"] },
  { key: "dessert", needles: ["яблок", "ягод", "десерт", "запекан"] },
  { key: "rice", needles: ["рис"] },
  { key: "chicken", needles: ["куриц", "индейк", "бедр"] },
  { key: "meat", needles: ["говяд", "свинин", "котлет", "гуляш", "стейк", "фарш", "плов"] },
  { key: "potato", needles: ["картоф", "пюре"] },
  { key: "vegetables", needles: ["овощ", "рагу", "капуст"] },
];

export function dishPhotoUrl(name: string, groups: string[] = []): string {
  const hay = `${name} ${groups.join(" ")}`.toLowerCase().replaceAll("ё", "е");
  for (const rule of RULES) {
    if (rule.needles.some((needle) => hay.includes(needle))) return PHOTOS[rule.key];
  }
  if (groups.includes("soup")) return PHOTOS.soup;
  if (groups.includes("salad")) return PHOTOS.salad;
  if (groups.includes("fish")) return PHOTOS.fish;
  if (groups.includes("chicken")) return PHOTOS.chicken;
  return PHOTOS.bowl;
}
