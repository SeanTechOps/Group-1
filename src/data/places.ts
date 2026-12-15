export type Category = "Nature" | "City" | "Food" | "History" | "Beach";
export type Region = "North" | "Central" | "South" | "Southwest";

export interface Place {
  id: string;
  name: string;
  category: Category;
  region: Region;
  emoji: string;
  image: string;
  location: string;
  rating?: number;
  reviews?: number;
  description: string;
}

export interface Spot {
  name: string;
  desc: string;
  map_url: string;
  image?: string;
}

export interface CebuCityInfo {
  city: string;
  tagline: string;
  spots: Spot[];
}

export const CATEGORIES: Category[] = ["Nature", "City", "Food", "History", "Beach"];
export const REGIONS: Region[] = ["North", "Central", "South", "Southwest"];

export const PLACES: Place[] = [
  {
    id: "p1",
    name: "Danasan Eco Adventure Park",
    category: "Nature",
    region: "North",
    emoji: "⛰️",
    image: "/places/danasan.jpg",
    location: "Danao City, Cebu",
    rating: 0,
    reviews: 0,
    description:
      "Tucked in the highlands of Danao City, Danasan Eco Adventure Park is Cebu's premier outdoor adrenaline destination. Spanning over 400 hectares of mountains, caves, rivers, and waterfalls, it offers extreme activities like the 400m Skydrop, wakeboarding on a cable lake, ATV trail rides, spelunking, and cliff jumping. It is ideal for barkada trips, team building, and weekend nature escapes away from the city heat.",
  },
  {
    id: "p2",
    name: "Sto. Tomas de Villanueva Parish Church",
    category: "History",
    region: "North",
    emoji: "⛪",
    image: "/places/danao-church.jpg",
    location: "Danao City, Cebu",
    rating: 0,
    reviews: 0,
    description:
      "Also known as Danao Church, this centuries-old coral-stone church was built during the Spanish colonial era and is dedicated to Saint Thomas of Villanova. Its weathered facade, arched windows, and peaceful courtyard reflect the deep Catholic heritage of northern Cebu. Visitors often stop by for quiet reflection, heritage photography, and to appreciate its enduring baroque-influenced architecture.",
  },
  {
    id: "p3",
    name: "Danao City Boardwalk & Sands",
    category: "Beach",
    region: "North",
    emoji: "🌅",
    image: "/places/danao-boardwalk.jpg",
    location: "Danao City, Cebu",
    rating: 0,
    reviews: 0,
    description:
      "A relaxing coastal promenade along the shores of Danao City where locals and travelers gather for sunset views, street food, and sea breezes. The boardwalk is especially lively in the late afternoon, offering grilled seafood stalls, cold drinks, and open spaces for families and friends to unwind while watching boats pass across the Tañon Strait.",
  },
  {
    id: "p4",
    name: "Mt. Manghilao",
    category: "Nature",
    region: "North",
    emoji: "🏔️",
    image: "/places/mt-manghilao.jpg",
    location: "Danao City, Cebu",
    rating: 0,
    reviews: 0,
    description:
      "Mt. Manghilao is a favorite beginner-to-intermediate hiking peak in northern Cebu, known for its rolling grassy ridges and breathtaking sunrise views above a sea of clouds. The trek usually takes 2 to 3 hours from the jump-off in Danao and rewards hikers with panoramic vistas of the northern coastline, nearby islands, and cool mountain air.",
  },
  {
    id: "p5",
    name: "Magellan's Cross & Basilica Minore del Sto. Niño",
    category: "History",
    region: "Central",
    emoji: "✝️",
    image: "/places/magellans-cross.jpg",
    location: "Cebu City",
    rating: 0,
    reviews: 0,
    description:
      "At the heart of downtown Cebu stands Magellan's Cross, planted in 1521 to mark the arrival of Christianity in the Philippines. Housed inside a octagonal stone kiosk with a painted ceiling, it sits right next to the Basilica Minore del Santo Niño — the country's oldest Roman Catholic church. Together they form the spiritual and historical center of Cebu, drawing pilgrims and history lovers year-round.",
  },
  {
    id: "p6",
    name: "Temple of Leah",
    category: "History",
    region: "Central",
    emoji: "🏛️",
    image: "/places/temple-of-leah.jpg",
    location: "Busay, Cebu City",
    rating: 0,
    reviews: 0,
    description:
      "Perched on the hills of Busay, the Temple of Leah is a grand Roman-inspired monument built by Teodorico Adarna as a tribute to his late wife, Leah. Its colonnades, bronze statues, marble staircases, and towering lion sculptures rival European palaces, while its elevated terrace offers sweeping views of Cebu City and the mountains beyond.",
  },
  {
    id: "p7",
    name: "Sirao Pictorial Garden",
    category: "Nature",
    region: "Central",
    emoji: "🌺",
    image: "/places/sirao.jpg",
    location: "Sirao, Cebu City",
    rating: 0,
    reviews: 0,
    description:
      "Often called the 'Little Amsterdam of Cebu', Sirao Pictorial Garden sits high in the mountains of Cebu City and blooms with thousands of colorful celosia flowers. It features themed photo spots, windmills, giant hand sculptures, and flower-lined pathways. The cool climate and vibrant floral landscape make it one of the most photographed attractions in Metro Cebu.",
  },
  {
    id: "p8",
    name: "TOPS Lookout",
    category: "City",
    region: "Central",
    emoji: "🌃",
    image: "/places/tops-lookout.jpg",
    location: "Busay, Cebu City",
    rating: 0,
    reviews: 0,
    description:
      "Located along the mountain ridge of Busay, TOPS Lookout gives a full 360-degree panoramic view of Metro Cebu, Mactan Island, and the surrounding sea. By day it's a cool picnic spot; by night it transforms into a romantic city-light viewpoint with open-air dining, live music, and cool mountain breezes.",
  },
  {
    id: "p9",
    name: "Mactan Shrine (Liberty Shrine)",
    category: "History",
    region: "Central",
    emoji: "🗿",
    image: "/places/mactan-shrine.jpg",
    location: "Lapu-Lapu City",
    rating: 0,
    reviews: 0,
    description:
      "The Mactan Shrine honors Datu Lapu-Lapu, the first Filipino chieftain to resist foreign conquest at the Battle of Mactan in 1521. The park features the towering bronze statue of Lapu-Lapu, a memorial obelisk, and a mural depicting the historic clash with Ferdinand Magellan — making it a must-visit heritage landmark on Mactan Island.",
  },
  {
    id: "p10",
    name: "10,000 Roses Cafe & More",
    category: "City",
    region: "Central",
    emoji: "🌹",
    image: "/places/10000-roses.jpg",
    location: "Cordova / Mactan",
    rating: 0,
    reviews: 0,
    description:
      "Situated along the coast of Cordova, 10,000 Roses Cafe is famous for its sea of glowing white LED roses that light up beautifully at dusk. Guests can enjoy coffee and comfort food while overlooking the water toward Mactan and Cebu City — a popular evening hangout for couples, families, and photographers.",
  },
  {
    id: "p11",
    name: "Olango Island Wildlife Sanctuary",
    category: "Nature",
    region: "Central",
    emoji: "🐦",
    image: "/places/olango.jpg",
    location: "Lapu-Lapu City",
    rating: 0,
    reviews: 0,
    description:
      "Covering 920 hectares of sand flats, mangroves, and coral reefs, Olango Island Wildlife Sanctuary is a major stopover for tens of thousands of migratory birds along the East Asian-Australasian Flyway. Visitors can explore boardwalks, go birdwatching, bike around the island, and snorkel in the adjacent marine sanctuary.",
  },
  {
    id: "p12",
    name: "Carcar Public Market (Lechon & Chicharon)",
    category: "Food",
    region: "South",
    emoji: "🍖",
    image: "/places/carcar-lechon.jpg",
    location: "Carcar City",
    rating: 0,
    reviews: 0,
    description:
      "Carcar is celebrated across Cebu for its legendary crispy lechon and chicharon. The public market and surrounding lechon stalls draw food travelers from all over the island for freshly roasted pork stuffed with lemongrass and spices, plus crackling pork rinds packed as pasalubong.",
  },
  {
    id: "p13",
    name: "St. Catherine of Alexandria Church & Rotunda",
    category: "History",
    region: "South",
    emoji: "🏛️",
    image: "/places/carcar-church.jpg",
    location: "Carcar City",
    rating: 0,
    reviews: 0,
    description:
      "Built in the 1860s, St. Catherine of Alexandria Church is one of Cebu's grandest Spanish-era stone churches, featuring Greco-Roman and baroque details, stained glass windows, and a historic bell tower. It faces Carcar's heritage rotunda and plaza, surrounded by well-preserved ancestral houses that showcase the city's rich colonial past.",
  },
  {
    id: "p14",
    name: "Panagsama Beach (Sardine Run)",
    category: "Beach",
    region: "Southwest",
    emoji: "🐠",
    image: "/places/panagsama.jpg",
    location: "Moalboal",
    rating: 0,
    reviews: 0,
    description:
      "Panagsama Beach in Moalboal is world-famous for the daily sardine run — millions of sardines swirling just meters from shore, accompanied by sea turtles and vibrant coral reefs. Dive shops, beachfront resorts, and sunset bars line the coast, making it the ultimate base for snorkeling, freediving, and scuba diving in Cebu.",
  },
  {
    id: "p15",
    name: "Basdaku White Beach",
    category: "Beach",
    region: "Southwest",
    emoji: "🏖️",
    image: "/places/basdaku.jpg",
    location: "Moalboal",
    rating: 0,
    reviews: 0,
    description:
      "Basdaku White Beach is a long stretch of fine white sand and clear turquoise water in Saavedra, Moalboal. Unlike the rocky shoreline of Panagsama, Basdaku is ideal for swimming, beach camping, and daytime picnics, with open beachfront cottages, local eateries, and gorgeous views of the Tañon Strait.",
  },
];

export const places: Record<string, CebuCityInfo> = {
  danao: {
    city: "Danao City (North Cebu)",
    tagline: "Home of Eco-Adventure, Heritage & Seaside Escapes",
    spots: [
      {
        name: "Danasan Eco Adventure Park",
        desc: "Skydrop, wakeboarding, waterfalls trekking, ug ATV rides sa bukid sa Danao.",
        map_url: "https://maps.google.com/?q=Danasan+Eco+Adventure+Park+Danao+Cebu",
        image: "/places/danasan.jpg",
      },
      {
        name: "Sto. Tomas de Villanueva Parish Church",
        desc: "One of the historical stone churches in the northern part of Cebu.",
        map_url: "https://maps.google.com/?q=Sto+Tomas+de+Villanueva+Parish+Church+Danao",
        image: "/places/danao-church.jpg",
      },
      {
        name: "Danao City Boardwalk & Sands",
        desc: "It's a great place to visit in the afternoon to chill, go on a food trip, and watch the sea.",
        map_url: "https://maps.google.com/?q=Danao+City+Boardwalk+and+Sands",
        image: "/places/danao-boardwalk.jpg",
      },
      {
        name: "Mt. Manghilao",
        desc: "A popular hiking spot for a sea of clouds and sunrise viewing.",
        map_url: "https://maps.google.com/?q=Mt+Manghilao+Danao+Cebu",
        image: "/places/mt-manghilao.jpg",
      },
    ],
  },
  cebu_city: {
    city: "Cebu City (Queen City of the South)",
    tagline: "Historical Landmarks & Mountain Viewpoints",
    spots: [
      {
        name: "Magellan's Cross & Basilica Minore del Sto. Niño",
        desc: "Center of Cebu's history and culture.",
        map_url: "https://maps.google.com/?q=Magellans+Cross+and+Basilica+Minore+del+Sto+Nino",
        image: "/places/magellans-cross.jpg",
      },
      {
        name: "Temple of Leah",
        desc: "Roman-inspired architecture here in Busay, with overlooking view of the whole Cebu.",
        map_url: "https://maps.google.com/?q=Temple+of+Leah+Cebu+City",
        image: "/places/temple-of-leah.jpg",
      },
      {
        name: "Sirao Pictorial Garden",
        desc: "Little Amsterdam of Cebu — Full of celosia flowers and Instagrammable spots.",
        map_url: "https://maps.google.com/?q=Sirao+Pictorial+Garden+Cebu",
        image: "/places/sirao.jpg",
      },
      {
        name: "TOPS Lookout",
        desc: "360-degree panoramic view of Metro Cebu, especially when night time.",
        map_url: "https://maps.google.com/?q=TOPS+Lookout+Cebu+City",
        image: "/places/tops-lookout.jpg",
      },
    ],
  },
  lapu_lapu: {
    city: "Lapu-Lapu City (Mactan Island)",
    tagline: "Historic Shrines & Tropical Island Hopping",
    spots: [
      {
        name: "Mactan Shrine (Liberty Shrine)",
        desc: "This is where the Battle of Mactan happens of Lapulapu and Magellan.",
        map_url: "https://maps.google.com/?q=Mactan+Shrine+Lapu-Lapu+City",
        image: "/places/mactan-shrine.jpg",
      },
      {
        name: "10,000 Roses Cafe & More",
        desc: "LED white roses sa Cordova/Mactan area where it shines when it starts to turn night time",
        map_url: "https://maps.google.com/?q=10000+Roses+Cafe+Cordova+Cebu",
        image: "/places/10000-roses.jpg",
      },
      {
        name: "Olango Island Wildlife Sanctuary",
        desc: "It is known for bird watching, biking, and marine sanctuary snorkeling.",
        map_url: "https://maps.google.com/?q=Olango+Island+Wildlife+Sanctuary",
        image: "/places/olango.jpg",
      },
    ],
  },
  carcar: {
    city: "Carcar City (Heritage City of the South)",
    tagline: "Ancestral Houses, Lechon & Chicharon",
    spots: [
      {
        name: "Carcar Public Market (Lechon & Chicharon)",
        desc: "They are known for their Carcar Lechon and crispy chicharon.",
        map_url: "https://maps.google.com/?q=Carcar+Public+Market+Cebu",
        image: "/places/carcar-lechon.jpg",
      },
      {
        name: "St. Catherine of Alexandria Church & Rotunda",
        desc: "Heritage plaza of the Spanish-American ancestral houses.",
        map_url: "https://maps.google.com/?q=St+Catherine+of+Alexandria+Church+Carcar",
        image: "/places/carcar-church.jpg",
      },
    ],
  },
  moalboal: {
    city: "Moalboal (Southwest Cebu)",
    tagline: "World-Famous Sardine Run & White Sand Beaches",
    spots: [
      {
        name: "Panagsama Beach (Sardine Run)",
        desc: "Go snorkeling with millions of sardines and sea turtles near the shore.",
        map_url: "https://maps.google.com/?q=Panagsama+Beach+Moalboal",
        image: "/places/panagsama.jpg",
      },
      {
        name: "Basdaku White Beach",
        desc: "A long, white-sand beach that's perfect for a group outing and camping.",
        map_url: "https://maps.google.com/?q=Basdaku+White+Beach+Moalboal",
        image: "/places/basdaku.jpg",
      },
    ],
  },
};