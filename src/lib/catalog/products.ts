import type { Product } from "../types";
import { MACROS } from "./macros";

/**
 * Справочник цен обычных магазинов РФ (уровень Пятёрочка / Магнит / Лента).
 * price — рубли за 1 кг, 1 л или 1 шт. pack — шаг покупки в граммах, мл или штуках.
 * Править цены здесь, не по экранам.
 */
type ProductSeed = Omit<Product, "proteinPer100" | "fatPer100" | "carbsPer100">;

const PRODUCT_SEEDS: ProductSeed[] = [
  { id: "potato", name: "Картофель", unit: "g", price: 42, pack: 1000, department: "vegetables", aliases: ["картошка", "картофель"], pantryQty: 2000, kcalPer100: 77, allergens: [] },
  { id: "onion", name: "Лук репчатый", unit: "g", price: 38, pack: 500, department: "vegetables", aliases: ["лук"], pantryQty: 700, kcalPer100: 41, allergens: [] },
  { id: "carrot", name: "Морковь", unit: "g", price: 48, pack: 500, department: "vegetables", aliases: ["морковь", "морковка"], pantryQty: 600, kcalPer100: 35, allergens: [] },
  { id: "cabbage", name: "Капуста белокочанная", unit: "g", price: 36, pack: 1000, department: "vegetables", aliases: ["капуста"], pantryQty: 1000, kcalPer100: 27, allergens: [] },
  { id: "beet", name: "Свёкла", unit: "g", price: 44, pack: 500, department: "vegetables", aliases: ["свекла", "свёкла"], pantryQty: 500, kcalPer100: 43, allergens: [] },
  { id: "tomato", name: "Помидоры", unit: "g", price: 189, pack: 500, department: "vegetables", aliases: ["помидоры", "томаты", "помидор"], pantryQty: 500, kcalPer100: 20, allergens: [] },
  { id: "cucumber", name: "Огурцы свежие", unit: "g", price: 159, pack: 500, department: "vegetables", aliases: ["огурцы", "огурец"], pantryQty: 400, kcalPer100: 15, allergens: [] },
  { id: "zucchini", name: "Кабачки", unit: "g", price: 89, pack: 500, department: "vegetables", aliases: ["кабачок", "кабачки"], pantryQty: 500, kcalPer100: 24, allergens: [] },
  { id: "pepper", name: "Перец болгарский", unit: "g", price: 229, pack: 400, department: "vegetables", aliases: ["перец", "болгарский перец"], pantryQty: 300, kcalPer100: 27, allergens: [] },
  { id: "garlic", name: "Чеснок", unit: "g", price: 320, pack: 100, department: "vegetables", aliases: ["чеснок"], pantryQty: 80, kcalPer100: 149, allergens: [] },
  { id: "greens", name: "Зелень", unit: "g", price: 450, pack: 50, department: "vegetables", aliases: ["укроп", "петрушка", "зелень"], pantryQty: 30, kcalPer100: 36, allergens: [] },
  { id: "apple", name: "Яблоки", unit: "g", price: 119, pack: 1000, department: "vegetables", aliases: ["яблоки", "яблоко"], pantryQty: 800, kcalPer100: 47, allergens: [] },
  { id: "banana", name: "Бананы", unit: "g", price: 109, pack: 1000, department: "vegetables", aliases: ["бананы", "банан"], pantryQty: 600, kcalPer100: 96, allergens: [] },
  { id: "lemon", name: "Лимон", unit: "pcs", price: 35, pack: 1, department: "vegetables", aliases: ["лимон", "цитрус", "цитрусовые"], pantryQty: 1, kcalPer100: 29, allergens: [] },
  { id: "berries", name: "Ягоды замороженные", unit: "g", price: 349, pack: 300, department: "frozen", aliases: ["ягоды", "вишня", "смородина"], pantryQty: 300, kcalPer100: 43, allergens: [], pleasant: true },
  { id: "mushrooms", name: "Шампиньоны", unit: "g", price: 279, pack: 400, department: "vegetables", aliases: ["грибы", "шампиньоны"], pantryQty: 300, kcalPer100: 27, allergens: [] },
  { id: "mandarin", name: "Мандарины", unit: "g", price: 189, pack: 1000, department: "vegetables", aliases: ["мандарины", "мандарин", "цитрус", "цитрусовые"], pantryQty: 600, kcalPer100: 53, allergens: [] },
  { id: "green_peas", name: "Горошек зелёный", unit: "g", price: 149, pack: 400, department: "grocery", aliases: ["горошек", "зелёный горошек", "зеленый горошек"], pantryQty: 200, kcalPer100: 55, allergens: [] },
  { id: "pickles", name: "Огурцы солёные", unit: "g", price: 169, pack: 500, department: "grocery", aliases: ["солёные огурцы", "соленые огурцы", "маринованные огурцы", "корнишоны"], pantryQty: 400, kcalPer100: 11, allergens: [] },

  { id: "milk", name: "Молоко 2,5%", unit: "ml", price: 82, pack: 900, department: "dairy", aliases: ["молоко"], pantryQty: 900, kcalPer100: 52, allergens: ["lactose"] },
  { id: "kefir", name: "Кефир", unit: "ml", price: 78, pack: 900, department: "dairy", aliases: ["кефир"], pantryQty: 900, kcalPer100: 40, allergens: ["lactose"] },
  { id: "sourcream", name: "Сметана 15%", unit: "g", price: 189, pack: 300, department: "dairy", aliases: ["сметана"], pantryQty: 250, kcalPer100: 158, allergens: ["lactose"] },
  { id: "cottage", name: "Творог 5%", unit: "g", price: 329, pack: 300, department: "dairy", aliases: ["творог"], pantryQty: 300, kcalPer100: 121, allergens: ["lactose"] },
  { id: "cheese", name: "Сыр российский", unit: "g", price: 649, pack: 200, department: "dairy", aliases: ["сыр"], pantryQty: 150, kcalPer100: 363, allergens: ["lactose"], pleasant: true },
  { id: "butter", name: "Масло сливочное", unit: "g", price: 980, pack: 180, department: "dairy", aliases: ["сливочное масло", "масло сливочное"], pantryQty: 180, kcalPer100: 748, allergens: ["lactose"] },
  { id: "yogurt", name: "Йогурт натуральный", unit: "g", price: 210, pack: 330, department: "dairy", aliases: ["йогурт"], pantryQty: 330, kcalPer100: 66, allergens: ["lactose"] },
  { id: "eggs", name: "Яйца С1", unit: "pcs", price: 11, pack: 10, department: "dairy", aliases: ["яйца", "яйцо"], pantryQty: 10, kcalPer100: 157, allergens: ["eggs"] },

  { id: "chicken", name: "Куриное филе", unit: "g", price: 379, pack: 700, department: "meat", aliases: ["курица", "куриное филе", "куриное", "грудка"], pantryQty: 500, kcalPer100: 113, allergens: [] },
  { id: "thighs", name: "Куриные бёдра", unit: "g", price: 269, pack: 800, department: "meat", aliases: ["бёдра", "бедра", "окорочка", "курица", "куриные"], pantryQty: 600, kcalPer100: 185, allergens: [] },
  { id: "mince", name: "Фарш домашний", unit: "g", price: 419, pack: 400, department: "meat", aliases: ["фарш"], pantryQty: 400, kcalPer100: 254, allergens: [] },
  { id: "beef", name: "Говядина", unit: "g", price: 649, pack: 500, department: "meat", aliases: ["говядина"], pantryQty: 400, kcalPer100: 187, allergens: [] },
  { id: "pork", name: "Свинина", unit: "g", price: 389, pack: 500, department: "meat", aliases: ["свинина"], pantryQty: 400, kcalPer100: 242, allergens: [] },
  { id: "herring", name: "Сельдь", unit: "g", price: 329, pack: 300, department: "meat", aliases: ["сельдь", "селёдка", "селедка", "рыба"], pantryQty: 200, kcalPer100: 217, allergens: ["fish"] },
  { id: "turkey", name: "Филе индейки", unit: "g", price: 429, pack: 600, department: "meat", aliases: ["индейка"], pantryQty: 400, kcalPer100: 104, allergens: [] },
  { id: "liver", name: "Печень куриная", unit: "g", price: 219, pack: 500, department: "meat", aliases: ["печень", "субпродукты"], pantryQty: 400, kcalPer100: 136, allergens: [] },
  { id: "pollock", name: "Минтай", unit: "g", price: 289, pack: 600, department: "meat", aliases: ["минтай", "рыба"], pantryQty: 400, kcalPer100: 72, allergens: ["fish"] },
  { id: "cod", name: "Треска", unit: "g", price: 549, pack: 500, department: "meat", aliases: ["треска", "рыба"], pantryQty: 400, kcalPer100: 78, allergens: ["fish"], pleasant: true },
  { id: "salmon", name: "Лосось", unit: "g", price: 1190, pack: 300, department: "meat", aliases: ["лосось", "сёмга", "семга", "рыба"], pantryQty: 250, kcalPer100: 208, allergens: ["fish"], pleasant: true },
  { id: "sausage", name: "Сосиски молочные", unit: "g", price: 349, pack: 400, department: "meat", aliases: ["сосиски"], pantryQty: 300, kcalPer100: 266, allergens: [] },

  { id: "bread", name: "Хлеб пшеничный", unit: "pcs", price: 48, pack: 1, department: "bread", aliases: ["хлеб", "батон"], pantryQty: 1, kcalPer100: 242, allergens: ["gluten"] },
  { id: "lavash", name: "Лаваш", unit: "pcs", price: 52, pack: 1, department: "bread", aliases: ["лаваш"], pantryQty: 1, kcalPer100: 277, allergens: ["gluten"] },

  { id: "oats", name: "Овсяные хлопья", unit: "g", price: 79, pack: 400, department: "grocery", aliases: ["овсянка", "хлопья", "геркулес"], pantryQty: 400, kcalPer100: 352, allergens: ["gluten"] },
  { id: "buckwheat", name: "Гречка", unit: "g", price: 89, pack: 800, department: "grocery", aliases: ["гречка", "крупы", "крупа"], pantryQty: 800, kcalPer100: 313, allergens: [] },
  { id: "rice", name: "Рис", unit: "g", price: 109, pack: 800, department: "grocery", aliases: ["рис", "крупы", "крупа"], pantryQty: 800, kcalPer100: 344, allergens: [] },
  { id: "millet", name: "Пшено", unit: "g", price: 69, pack: 700, department: "grocery", aliases: ["пшено", "крупы"], pantryQty: 500, kcalPer100: 342, allergens: [] },
  { id: "semolina", name: "Манка", unit: "g", price: 59, pack: 700, department: "grocery", aliases: ["манка"], pantryQty: 400, kcalPer100: 333, allergens: ["gluten"] },
  { id: "barley", name: "Перловка", unit: "g", price: 49, pack: 700, department: "grocery", aliases: ["перловка", "перловая крупа", "крупы"], pantryQty: 500, kcalPer100: 320, allergens: ["gluten"] },
  { id: "pasta", name: "Макароны", unit: "g", price: 99, pack: 450, department: "grocery", aliases: ["макароны", "паста", "вермишель"], pantryQty: 450, kcalPer100: 344, allergens: ["gluten"] },
  { id: "flour", name: "Мука пшеничная", unit: "g", price: 54, pack: 1000, department: "grocery", aliases: ["мука"], pantryQty: 1000, kcalPer100: 342, allergens: ["gluten"] },
  { id: "sugar", name: "Сахар", unit: "g", price: 69, pack: 900, department: "grocery", aliases: ["сахар"], pantryQty: 700, kcalPer100: 399, allergens: [] },
  { id: "salt", name: "Соль", unit: "g", price: 24, pack: 1000, department: "grocery", aliases: ["соль"], pantryQty: 500, kcalPer100: 0, allergens: [] },
  { id: "oil", name: "Масло подсолнечное", unit: "ml", price: 139, pack: 900, department: "grocery", aliases: ["масло", "растительное масло", "подсолнечное масло"], pantryQty: 500, kcalPer100: 899, allergens: [] },
  { id: "tomato_paste", name: "Томатная паста", unit: "g", price: 390, pack: 200, department: "grocery", aliases: ["томатная паста", "паста томатная"], pantryQty: 150, kcalPer100: 92, allergens: [] },
  { id: "peas", name: "Горох колотый", unit: "g", price: 79, pack: 800, department: "grocery", aliases: ["горох"], pantryQty: 500, kcalPer100: 298, allergens: [] },
  { id: "lentils", name: "Чечевица", unit: "g", price: 149, pack: 450, department: "grocery", aliases: ["чечевица"], pantryQty: 400, kcalPer100: 295, allergens: [] },
  { id: "beans", name: "Фасоль", unit: "g", price: 129, pack: 450, department: "grocery", aliases: ["фасоль"], pantryQty: 400, kcalPer100: 298, allergens: [] },
  { id: "mayo", name: "Майонез", unit: "g", price: 169, pack: 400, department: "grocery", aliases: ["майонез"], pantryQty: 200, kcalPer100: 621, allergens: ["eggs"] },
  { id: "honey", name: "Мёд", unit: "g", price: 420, pack: 350, department: "grocery", aliases: ["мёд", "мед"], pantryQty: 200, kcalPer100: 329, allergens: [] },
  { id: "soy_sauce", name: "Соевый соус", unit: "ml", price: 280, pack: 200, department: "grocery", aliases: ["соевый соус", "соя"], pantryQty: 100, kcalPer100: 53, allergens: ["soy", "gluten"] },
  { id: "nuts", name: "Грецкие орехи", unit: "g", price: 890, pack: 150, department: "grocery", aliases: ["орехи", "грецкие орехи"], pantryQty: 80, kcalPer100: 654, allergens: ["nuts"] },
  { id: "peanut", name: "Арахис", unit: "g", price: 320, pack: 150, department: "grocery", aliases: ["арахис"], pantryQty: 80, kcalPer100: 567, allergens: ["peanut"] },
  { id: "dumplings", name: "Пельмени", unit: "g", price: 279, pack: 800, department: "frozen", aliases: ["пельмени", "полуфабрикаты"], pantryQty: 500, kcalPer100: 275, allergens: ["gluten", "eggs"] },
  { id: "tea", name: "Чай чёрный", unit: "g", price: 640, pack: 100, department: "other", aliases: ["чай"], pantryQty: 50, kcalPer100: 1, allergens: [] },

  { id: "cream", name: "Сливки 20%", unit: "ml", price: 290, pack: 200, department: "dairy", aliases: ["сливки", "сливки 20%"], pantryQty: 200, kcalPer100: 205, allergens: ["lactose"] },
  { id: "feta", name: "Сыр фета", unit: "g", price: 890, pack: 200, department: "dairy", aliases: ["фета", "сыр фета"], pantryQty: 150, kcalPer100: 264, allergens: ["lactose"], pleasant: true },
  { id: "cream_cheese", name: "Творожный сыр", unit: "g", price: 720, pack: 140, department: "dairy", aliases: ["творожный сыр", "сливочный сыр"], pantryQty: 140, kcalPer100: 253, allergens: ["lactose"], pleasant: true },
  { id: "suluguni", name: "Сыр сулугуни", unit: "g", price: 780, pack: 200, department: "dairy", aliases: ["сулугуни"], pantryQty: 150, kcalPer100: 286, allergens: ["lactose"], pleasant: true },
  { id: "parmesan", name: "Пармезан", unit: "g", price: 1890, pack: 100, department: "dairy", aliases: ["пармезан"], pantryQty: 80, kcalPer100: 392, allergens: ["lactose"], pleasant: true },
  { id: "avocado", name: "Авокадо", unit: "g", price: 490, pack: 200, department: "vegetables", aliases: ["авокадо"], pantryQty: 200, kcalPer100: 160, allergens: [], pleasant: true },
  { id: "pear", name: "Груши", unit: "g", price: 189, pack: 500, department: "vegetables", aliases: ["груши", "груша"], pantryQty: 400, kcalPer100: 47, allergens: [] },
  { id: "mango", name: "Манго", unit: "g", price: 420, pack: 400, department: "vegetables", aliases: ["манго"], pantryQty: 300, kcalPer100: 60, allergens: [], pleasant: true },
  { id: "broccoli", name: "Брокколи", unit: "g", price: 279, pack: 400, department: "vegetables", aliases: ["брокколи"], pantryQty: 300, kcalPer100: 34, allergens: [] },
  { id: "spinach", name: "Шпинат", unit: "g", price: 490, pack: 125, department: "vegetables", aliases: ["шпинат"], pantryQty: 100, kcalPer100: 23, allergens: [] },
  { id: "pumpkin", name: "Тыква", unit: "g", price: 69, pack: 1000, department: "vegetables", aliases: ["тыква"], pantryQty: 800, kcalPer100: 26, allergens: [] },
  { id: "ginger", name: "Имбирь", unit: "g", price: 420, pack: 50, department: "vegetables", aliases: ["имбирь", "острое"], pantryQty: 40, kcalPer100: 80, allergens: [] },
  { id: "shrimp", name: "Креветки", unit: "g", price: 1190, pack: 300, department: "meat", aliases: ["креветки", "креветка", "морепродукты"], pantryQty: 200, kcalPer100: 95, allergens: ["seafood"], pleasant: true },
  { id: "bacon", name: "Бекон", unit: "g", price: 690, pack: 200, department: "meat", aliases: ["бекон", "свинина"], pantryQty: 150, kcalPer100: 458, allergens: [], pleasant: true },
  { id: "ham", name: "Ветчина", unit: "g", price: 620, pack: 200, department: "meat", aliases: ["ветчина", "свинина"], pantryQty: 150, kcalPer100: 279, allergens: [] },
  { id: "trout", name: "Форель", unit: "g", price: 980, pack: 400, department: "meat", aliases: ["форель", "дорадо", "рыба"], pantryQty: 300, kcalPer100: 148, allergens: ["fish"], pleasant: true },
  { id: "coconut_milk", name: "Кокосовое молоко", unit: "ml", price: 340, pack: 400, department: "grocery", aliases: ["кокосовое молоко"], pantryQty: 400, kcalPer100: 197, allergens: [] },
  { id: "quinoa", name: "Киноа", unit: "g", price: 460, pack: 300, department: "grocery", aliases: ["киноа"], pantryQty: 250, kcalPer100: 368, allergens: [] },
  { id: "mustard", name: "Горчица", unit: "g", price: 240, pack: 180, department: "grocery", aliases: ["горчица", "острое"], pantryQty: 80, kcalPer100: 143, allergens: [] },
  { id: "raisins", name: "Изюм", unit: "g", price: 320, pack: 150, department: "grocery", aliases: ["изюм"], pantryQty: 100, kcalPer100: 299, allergens: [] },
  { id: "prunes", name: "Чернослив", unit: "g", price: 390, pack: 200, department: "grocery", aliases: ["чернослив"], pantryQty: 150, kcalPer100: 256, allergens: [] },
  { id: "olives", name: "Маслины", unit: "g", price: 460, pack: 300, department: "grocery", aliases: ["маслины", "оливки"], pantryQty: 150, kcalPer100: 115, allergens: [] },
  { id: "spices", name: "Специи", unit: "g", price: 980, pack: 20, department: "grocery", aliases: ["специи", "зира", "куркума", "паприка", "розмарин", "острое"], pantryQty: 20, kcalPer100: 320, allergens: [] },
  { id: "curry", name: "Карри", unit: "g", price: 920, pack: 20, department: "grocery", aliases: ["карри", "острое"], pantryQty: 20, kcalPer100: 325, allergens: [] },
  { id: "cinnamon", name: "Корица", unit: "g", price: 780, pack: 15, department: "grocery", aliases: ["корица"], pantryQty: 15, kcalPer100: 247, allergens: [] },
];

export const PRODUCTS: Product[] = PRODUCT_SEEDS.map((product) => {
  const macros = MACROS[product.id] ?? { protein: 0, fat: 0, carbs: 0 };
  return {
    ...product,
    proteinPer100: macros.protein,
    fatPer100: macros.fat,
    carbsPer100: macros.carbs,
  };
});

export const PRODUCT_MAP = new Map(PRODUCTS.map((p) => [p.id, p]));

export function getProduct(id: string): Product {
  const product = PRODUCT_MAP.get(id);
  if (!product) throw new Error(`Неизвестный продукт: ${id}`);
  return product;
}

export function ingredientGrams(product: Product, qty: number): number {
  if (product.unit !== "pcs") return qty;
  if (product.id === "eggs") return qty * 55;
  if (product.id === "bread") return qty * 350;
  if (product.id === "lavash") return qty * 200;
  if (product.id === "lemon") return qty * 90;
  return qty * 100;
}

export function findProductByText(text: string): Product | undefined {
  const needle = normalize(text);
  if (!needle) return undefined;
  return PRODUCTS.find((p) => {
    if (normalize(p.name) === needle || normalize(p.id) === needle) return true;
    return p.aliases.some((alias) => normalize(alias) === needle || needle.includes(normalize(alias)));
  });
}

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^a-zа-я0-9\s]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}
