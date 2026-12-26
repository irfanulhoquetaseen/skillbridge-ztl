export const PRICES = { university: 10000, employer: 1000, student: 20 };
export const COSTS = { university: 2000, employer: 200, student: 4 };
export const YEARS = [
  { year: 1, universities: 10, employers: 50, students: 2500 },
  { year: 2, universities: 100, employers: 600, students: 40000 },
  { year: 3, universities: 600, employers: 4000, students: 250000 },
  { year: 4, universities: 1800, employers: 13000, students: 750000 },
  { year: 5, universities: 4000, employers: 30000, students: 1500000 },
];
export type Year = (typeof YEARS)[number];
export const revenue = (y: Year) => y.universities * PRICES.university + y.employers * PRICES.employer + y.students * PRICES.student;
export const cost = (y: Year) => y.universities * COSTS.university + y.employers * COSTS.employer + y.students * COSTS.student;
export const margin = (y: Year) => Math.round((1 - cost(y) / revenue(y)) * 100);
export const money = (n: number) => { const m = n / 1e6; return `US$${m < 10 ? Math.round(m * 10) / 10 : Math.round(m)}M`; };
