import heroImg from "../assets/5359495c5261b71f-image_20261212_150220.webp";
import strengthImg from "../assets/b061dec29fd8cf82-image_20261212_150213.webp";
import cardioImg from "../assets/6079ac3df32cfe15-image_20261212_150215.webp";
import functionalImg from "../assets/eae2ae8b178e3b03-image_20261212_150213_1.webp";
import recoveryImg from "../assets/40f6b6eb1050a1a9-image_20261212_150213_2.webp";
import personalImg from "../assets/personal-training.jpg";
import nutritionImg from "../assets/nutrition-guidance.jpg";
import whyFloorImg from "../assets/why-gym-floor.jpg";
import type { Lang, Program, ProgramId } from "../types";

export { heroImg, whyFloorImg };

export const programs: Program[] = [
  {
    id: "strength",
    cat: "Strength",
    img: strengthImg,
    copy: {
      en: {
        title: "Strength Training",
        desc: "Free weights, machines, and progressive overload guidance.",
        catLabel: "Strength",
        alt: "Strength Training — dumbbell and barbell zone",
        features: ["Dumbbell & barbell zone", "Guided progression", "Form focus"],
        benefits: [
          "Build a structured strength routine",
          "Learn safe lifting form",
          "Progress week by week",
        ],
        who: "Beginners to experienced lifters who want structure.",
        bring: "Workout clothes, water bottle, towel.",
      },
      hi: {
        title: "Strength Training",
        desc: "Free weights, machines aur progressive overload guidance.",
        catLabel: "Strength",
        alt: "Strength Training — dumbbell aur barbell zone",
        features: ["Dumbbell aur barbell zone", "Guided progression", "Sahi form par focus"],
        benefits: [
          "Ek structured strength routine banayein",
          "Safe lifting technique seekhein",
          "Har hafte steady progress dekhein",
        ],
        who: "Beginners se experienced lifters tak jo structure chahte hain.",
        bring: "Workout kapde, paani ki bottle, towel.",
      },
    },
  },
  {
    id: "cardio",
    cat: "Cardio",
    img: cardioImg,
    copy: {
      en: {
        title: "Cardio Zone",
        desc: "Treadmills, cycles & stamina building.",
        catLabel: "Cardio",
        alt: "Cardio Zone — treadmills and training equipment",
        features: ["Treadmills & cycles", "Stamina building", "Warm-up guidance"],
        benefits: [
          "Improve stamina at your pace",
          "Use cardio as warm-up or main session",
          "Track effort session by session",
        ],
        who: "Anyone building stamina or warming up for training.",
        bring: "Workout clothes, water bottle, towel.",
      },
      hi: {
        title: "Cardio Zone",
        desc: "Treadmills, cycles aur stamina badhane ki training.",
        catLabel: "Cardio",
        alt: "Cardio Zone — treadmills aur cardio equipment",
        features: ["Treadmills aur cycles", "Stamina building", "Warm-up guidance"],
        benefits: [
          "Apni speed se stamina improve karein",
          "Warm-up ya main cardio session ke liye best",
          "Har session me apna effort track karein",
        ],
        who: "Jo bhi stamina badhana chahta hai ya training se pehle warm-up chahta hai.",
        bring: "Workout kapde, paani ki bottle, towel.",
      },
    },
  },
  {
    id: "functional",
    cat: "Functional",
    img: functionalImg,
    copy: {
      en: {
        title: "Functional Training",
        desc: "Kettlebells, ropes, mobility & core.",
        catLabel: "Functional",
        alt: "Functional Training — kettlebells and open floor",
        features: ["Kettlebells & ropes", "Mobility & core", "Full-body movement"],
        benefits: [
          "Move better in everyday life",
          "Build core strength and balance",
          "Add variety to training",
        ],
        who: "People who want movement, mobility and core work.",
        bring: "Workout clothes, water bottle, towel.",
      },
      hi: {
        title: "Functional Training",
        desc: "Kettlebells, battle ropes, mobility aur core workouts.",
        catLabel: "Functional",
        alt: "Functional Training — kettlebells aur open floor",
        features: ["Kettlebells aur ropes", "Mobility aur core", "Full-body movement"],
        benefits: [
          "Rozmarra ki movement aur agility behtar banayein",
          "Core strength aur balance build karein",
          "Training me naya variety laayein",
        ],
        who: "Jo log movement, mobility aur core strength par kaam karna chahte hain.",
        bring: "Workout kapde, paani ki bottle, towel.",
      },
    },
  },
  {
    id: "personal",
    cat: "Coaching",
    img: personalImg,
    copy: {
      en: {
        title: "Personal Training",
        desc: "1-on-1 coaching tailored to your goal.",
        catLabel: "Coaching",
        alt: "Personal Training — gym interior with dumbbell rack",
        features: ["1-on-1 coaching", "Goal-based plan", "Session structure"],
        benefits: [
          "A plan built around your goal",
          "Direct guidance during sessions",
          "Clear next steps after each session",
        ],
        who: "Anyone who wants personal guidance and accountability.",
        bring: "Workout clothes, water bottle, towel.",
      },
      hi: {
        title: "Personal Training",
        desc: "Aapke goal ke hisaab se 1-on-1 coaching.",
        catLabel: "Coaching",
        alt: "Personal Training — gym floor aur dumbbell rack",
        features: ["1-on-1 personal coaching", "Goal-based workout plan", "Har session ka structure"],
        benefits: [
          "Aapke goal ke mutabik custom plan",
          "Workout ke dauraan direct coach guidance",
          "Har session ke baad clear next steps",
        ],
        who: "Jo log personal attention aur regular accountability chahte hain.",
        bring: "Workout kapde, paani ki bottle, towel.",
      },
    },
  },
  {
    id: "nutrition",
    cat: "Coaching",
    img: nutritionImg,
    copy: {
      en: {
        title: "Nutrition Guidance",
        desc: "Simple, sustainable eating habits.",
        catLabel: "Coaching",
        alt: "Nutrition Guidance — gym recovery and consultation area",
        features: ["Simple eating habits", "Sustainable routines", "Goal alignment"],
        benefits: [
          "Build habits you can keep",
          "Connect food habits with training",
          "Keep guidance simple and practical",
        ],
        who: "Anyone who wants simple nutrition structure.",
        bring: "Your current routine and questions for the team.",
      },
      hi: {
        title: "Nutrition Guidance",
        desc: "Aasaan aur sustainable khaane ki aadatein.",
        catLabel: "Coaching",
        alt: "Nutrition Guidance — gym consultation aur recovery area",
        features: ["Simple eating habits", "Sustainable daily routine", "Goal ke saath alignment"],
        benefits: [
          "Aisi habits jo aap lambe samay tak follow kar sakein",
          "Apni diet ko training ke saath align karein",
          "Bina complicated rules ke practical guidance",
        ],
        who: "Jo log bina extreme diet ke simple nutrition structure chahte hain.",
        bring: "Apna current daily routine aur team se poochhne ke sawaal.",
      },
    },
  },
  {
    id: "recovery",
    cat: "Recovery",
    img: recoveryImg,
    copy: {
      en: {
        title: "Recovery & Mobility",
        desc: "Stretching, mobility, and cool-down routines.",
        catLabel: "Recovery",
        alt: "Recovery and Mobility — stretching and cool-down space",
        features: ["Stretching", "Mobility routines", "Cool-down guidance"],
        benefits: [
          "Cool down with purpose",
          "Support mobility and flexibility",
          "Balance hard sessions with recovery",
        ],
        who: "All levels, especially after strength or cardio days.",
        bring: "Workout clothes, water bottle, towel.",
      },
      hi: {
        title: "Recovery & Mobility",
        desc: "Stretching, mobility aur proper cool-down routines.",
        catLabel: "Recovery",
        alt: "Recovery and Mobility — stretching aur cool-down zone",
        features: ["Guided stretching", "Joint mobility routines", "Cool-down guidance"],
        benefits: [
          "Workout ke baad sahi tarah cool down karein",
          "Flexibility aur joint mobility badhayein",
          "Heavy sessions ke saath recovery balance karein",
        ],
        who: "Har level ke members, khaaskar strength ya cardio ke baad.",
        bring: "Workout kapde, paani ki bottle, towel.",
      },
    },
  },
];

export function getProgramCopy(id: ProgramId, lang: Lang) {
  const prog = programs.find((p) => p.id === id) ?? programs[0];
  return prog.copy[lang];
}

export function resolveProgramDisplayTitle(programValue: string, lang: Lang): string {
  const byId = programs.find((p) => p.id === programValue);
  if (byId) return byId.copy[lang].title;
  const byEnTitle = programs.find((p) => p.copy.en.title === programValue);
  if (byEnTitle) return byEnTitle.copy[lang].title;
  return programValue;
}
