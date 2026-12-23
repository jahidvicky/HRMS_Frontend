import Bunting from "./scenes/Bunting";
import Christmas from "./scenes/Christmas";
import Diwali from "./scenes/Diwali";
import Dussehra from "./scenes/Dussehra";
import Holi from "./scenes/Holi";
import NewYear from "./scenes/NewYear";
import Rakhi from "./scenes/Rakhi";
import { IndependenceDay, RepublicDay } from "./scenes/India";
import { Anniversary, Birthday } from "./scenes/Personal";
import { confetti, diwaliSky, goldConfetti, gulal, newYearSky, petals, snow, tricolourConfetti, victorySky } from "./effects";

const firstName = (person) => String(person || "").trim().split(/\s+/)[0];
const greet = (words, { person, today }) =>
    `${words}${today ? "" : " in advance"}${firstName(person) ? `, ${firstName(person)}` : ""}`;

// How each celebration looks, reads and sounds.
const LOOKS = {
    other: (item) => ({
        Scene: Bunting,
        title: item.name,
        line: "Wishing you a happy holiday",
    }),
    christmas: () => ({
        Scene: Christmas,
        particles: snow,
        sound: "jingle",
        title: "Merry Christmas",
        line: "Wishing you and your family joy, warmth and a bright holiday",
    }),
    newyear: ({ year }) => ({
        Scene: NewYear,
        particles: newYearSky,
        title: `Happy New Year ${year}`,
        line: "Good health, happiness and success to you in the year ahead",
    }),
    holi: () => ({
        Scene: Holi,
        particles: gulal,
        title: "Happy Holi",
        line: "May your days be full of colour, laughter and sweetness",
    }),
    diwali: () => ({
        Scene: Diwali,
        particles: diwaliSky,
        title: "Happy Diwali",
        line: "May the light of the diyas bring you peace and prosperity",
    }),
    rakhi: () => ({
        Scene: Rakhi,
        particles: petals,
        title: "Happy Raksha Bandhan",
        line: "Celebrating the bond of love and care between brothers and sisters",
    }),
    dussehra: () => ({
        Scene: Dussehra,
        particles: victorySky,
        title: "Happy Dussehra",
        line: "May good always win over evil, as Shri Ram won over Ravan",
    }),
    independence: () => ({
        Scene: IndependenceDay,
        particles: tricolourConfetti,
        title: "Happy Independence Day",
        line: "Saluting the courage and sacrifice that won India its freedom",
    }),
    republic: () => ({
        Scene: RepublicDay,
        particles: petals,
        title: "Happy Republic Day",
        line: "Proud of our Constitution, and united as one India",
    }),
    birthday: (item) => ({
        Scene: Birthday,
        particles: confetti,
        title: greet("Happy Birthday", item),
        line: "Wishing you good health, happiness and a wonderful year ahead",
    }),
    anniversary: (item) => ({
        Scene: Anniversary,
        particles: goldConfetti,
        title: greet("Happy Work Anniversary", item),
        line: `Thank you for ${item.years} ${item.years === 1 ? "year" : "years"} of good work with us`,
    }),
};

export const celebrationLook = (item) => (LOOKS[item.key] || LOOKS.other)(item);
